import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { Resend } from 'resend'
import dotenv from 'dotenv'
import { validate, renderTable, singleLine } from './lib.js'

dotenv.config()

const { RESEND_API_KEY, CONTACT_EMAIL, FRONTEND_URL, NODE_ENV } = process.env
const isProd = NODE_ENV === 'production'

if (!RESEND_API_KEY || !CONTACT_EMAIL) {
  console.error('Missing RESEND_API_KEY or CONTACT_EMAIL. Emails cannot be sent.')
  if (isProd) process.exit(1)
}

// FRONTEND_URL may hold several comma-separated origins. Without it, only
// localhost is allowed outside production, and nothing is allowed in production.
const allowedOrigins = (FRONTEND_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean)

const corsOptions = {
  origin(origin, cb) {
    if (!origin) return cb(null, true) // same-origin or non-browser clients
    if (allowedOrigins.includes(origin)) return cb(null, true)
    if (!isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true)
    return cb(null, false)
  },
  methods: ['POST', 'GET'],
}

const app = express()
app.set('trust proxy', 1) // Render/Vercel sit behind one proxy; needed for correct client IPs
app.disable('x-powered-by')
app.use(helmet())
app.use(cors(corsOptions))
app.use(express.json({ limit: '10kb' }))

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
})

const resend = new Resend(RESEND_API_KEY)
const FROM = 'Golden Morocco Voyage <contact@goldenmoroccovoyage.com>'

async function sendMail({ subject, html, replyTo }) {
  const { error } = await resend.emails.send({
    from: FROM,
    to: CONTACT_EMAIL,
    replyTo,
    subject: singleLine(subject).slice(0, 200),
    html,
  })
  if (error) throw new Error(error.message || 'Resend error')
}

function formRoute({ rules, build }) {
  return async (req, res) => {
    // Honeypot: real users never see or fill this field. Pretend success to bots.
    if (req.body && typeof req.body.website === 'string' && req.body.website.trim()) {
      return res.json({ success: true })
    }
    const result = validate(req.body, rules)
    if (!result.ok) return res.status(400).json({ error: 'Invalid input', fields: result.errors })
    try {
      await sendMail({ ...build(result.data), replyTo: result.data.email })
      res.json({ success: true })
    } catch (error) {
      console.error('Email error:', error.message)
      res.status(502).json({ error: 'Failed to send email' })
    }
  }
}

app.get('/health', (_req, res) => res.json({ ok: true }))

app.post(
  '/api/contact',
  formLimiter,
  formRoute({
    rules: {
      name: { required: true, max: 100 },
      email: { type: 'email', required: true, max: 200 },
      destination: { required: true, max: 100 },
      travelers: { type: 'int', required: true, min: 1, max: 30 },
      message: { max: 3000 },
    },
    build: (d) => ({
      subject: `Nouvelle demande: ${d.name} - ${d.destination}`,
      html: renderTable('Nouvelle demande de contact - Golden Morocco Voyage', [
        ['Nom', d.name],
        ['Email', d.email],
        ['Destination', d.destination],
        ['Voyageurs', d.travelers],
        ['Message', d.message || 'Aucun message'],
      ]),
    }),
  }),
)

app.post(
  '/api/booking',
  formLimiter,
  formRoute({
    rules: {
      name: { required: true, max: 100 },
      email: { type: 'email', required: true, max: 200 },
      phone: { max: 40 },
      travelers: { type: 'int', required: true, min: 1, max: 30 },
      date: { type: 'date', required: true },
      destination: { required: true, max: 150 },
    },
    build: (d) => ({
      subject: `Réservation: ${d.name} - ${d.destination} (${d.date})`,
      html: renderTable('Nouvelle réservation - Golden Morocco Voyage', [
        ['Nom', d.name],
        ['Email', d.email],
        ['Téléphone', d.phone || 'Non renseigné'],
        ['Destination', d.destination],
        ['Voyageurs', d.travelers],
        ['Date', d.date],
      ]),
    }),
  }),
)

// JSON error handler (malformed JSON, oversized bodies)
app.use((err, _req, res, _next) => {
  const status = err.status && err.status < 500 ? err.status : 500
  res.status(status).json({ error: status === 500 ? 'Server error' : 'Bad request' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
})
