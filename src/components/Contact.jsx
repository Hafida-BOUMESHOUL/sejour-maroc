import { useState, useEffect } from 'react'
import { Send, Phone, Mail, MapPin, Loader } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import './Contact.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const EMPTY_FORM = {
  name: '',
  email: '',
  destination: '',
  travelers: '',
  message: '',
  website: '', // honeypot, must stay empty
}

function Contact({ customRoute }) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    if (customRoute) {
      setFormData((prev) => ({
        ...prev,
        destination: 'circuit',
        message: `${t.customRouteMessage}${customRoute}`,
      }))
    }
    // Re-run only when a new route is requested, not when the language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customRoute])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    setStatus(null)

    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setStatus('success')
        setFormData(EMPTY_FORM)
      } else {
        setStatus(res.status === 429 ? 'rateLimit' : 'error')
      }
    } catch {
      setStatus('error')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="contact section" id="contact">
      <div className="container">
        <div className="contact__grid">
          <div className="contact__info">
            <span className="contact__label">{t.contact.label}</span>
            <h2 className="section-title">{t.contact.title}</h2>
            <p className="contact__desc">{t.contact.desc}</p>

            <div className="contact__details">
              <div className="contact__detail">
                <Phone size={20} aria-hidden="true" />
                <div>
                  <span className="contact__detail-label">{t.contact.phone}</span>
                  <a className="contact__detail-value" href="tel:+212661248503">+212 661 248 503</a>
                </div>
              </div>
              <div className="contact__detail">
                <Mail size={20} aria-hidden="true" />
                <div>
                  <span className="contact__detail-label">{t.contact.email}</span>
                  <a className="contact__detail-value" href="mailto:contact@goldenmoroccovoyage.com">
                    contact@goldenmoroccovoyage.com
                  </a>
                </div>
              </div>
              <div className="contact__detail">
                <MapPin size={20} aria-hidden="true" />
                <div>
                  <span className="contact__detail-label">{t.contact.address}</span>
                  <span className="contact__detail-value">Marrakech, Maroc</span>
                </div>
              </div>
            </div>
          </div>

          <form className="contact__form" onSubmit={handleSubmit}>
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                type="text" id="website" name="website" tabIndex={-1} autoComplete="off"
                value={formData.website} onChange={handleChange}
              />
            </div>

            <div className="contact__form-row">
              <div className="contact__form-group">
                <label htmlFor="name">{t.contact.form.name}</label>
                <input
                  type="text" id="name" name="name" autoComplete="name" maxLength={100}
                  placeholder={t.contact.form.namePlaceholder}
                  value={formData.name} onChange={handleChange} required
                />
              </div>
              <div className="contact__form-group">
                <label htmlFor="email">{t.contact.form.email}</label>
                <input
                  type="email" id="email" name="email" autoComplete="email" maxLength={200}
                  placeholder={t.contact.form.emailPlaceholder}
                  value={formData.email} onChange={handleChange} required
                />
              </div>
            </div>

            <div className="contact__form-row">
              <div className="contact__form-group">
                <label htmlFor="destination">{t.contact.form.destination}</label>
                <select
                  id="destination" name="destination"
                  value={formData.destination} onChange={handleChange} required
                >
                  <option value="">{t.contact.form.destinationPlaceholder}</option>
                  {t.destinationOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div className="contact__form-group">
                <label htmlFor="travelers">{t.contact.form.travelers}</label>
                <input
                  type="number" id="travelers" name="travelers" inputMode="numeric"
                  placeholder="2" min="1" max="30"
                  value={formData.travelers} onChange={handleChange} required
                />
              </div>
            </div>

            <div className="contact__form-group">
              <label htmlFor="message">{t.contact.form.message}</label>
              <textarea
                id="message" name="message" rows="4" maxLength={3000}
                placeholder={t.contact.form.messagePlaceholder}
                value={formData.message} onChange={handleChange}
              ></textarea>
            </div>

            {status === 'success' && (
              <p className="contact__status contact__status--success" role="status">{t.contact.successMsg}</p>
            )}
            {(status === 'error' || status === 'rateLimit') && (
              <p className="contact__status contact__status--error" role="alert">
                {status === 'rateLimit' ? t.errors.rateLimit : t.errors.send}
              </p>
            )}

            <button type="submit" className="btn btn-primary contact__submit" disabled={sending}>
              {sending ? <Loader size={18} className="spinning" /> : <Send size={18} />}
              {t.contact.form.submit}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Contact
