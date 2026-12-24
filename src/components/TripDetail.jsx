import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Clock, MapPin,
  Check, X, CheckCircle, Send, Loader,
} from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import Seo from './Seo'
import { buildMeta } from '../seo/meta'
import { destinations, circuits } from '../data/destinations'
import { homePath, tripPath } from '../seo/paths'
import './TripDetail.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const EMPTY_FORM = {
  name: '', email: '', phone: '', travelers: '', date: '',
  website: '', // honeypot, must stay empty
}

function TripDetail({ destination }) {
  const { t, lang } = useLanguage()
  const navigate = useNavigate()
  const localized = destination.i18n[lang] || destination.i18n.fr

  const [form, setForm] = useState(EMPTY_FORM)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    setStatus(null)

    try {
      const res = await fetch(`${API_URL}/api/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, destination: destination.title }),
      })

      if (res.ok) {
        setStatus('success')
        setForm(EMPTY_FORM)
      } else {
        setStatus(res.status === 429 ? 'rateLimit' : 'error')
      }
    } catch {
      setStatus('error')
    } finally {
      setSending(false)
    }
  }

  const today = new Date().toISOString().slice(0, 10)
  const sameGroup = circuits.some((c) => c.id === destination.id) ? circuits : destinations
  const related = sameGroup.filter((d) => d.id !== destination.id).slice(0, 3)

  return (
    <div className="trip-detail">
      <Seo meta={buildMeta({ lang, trip: destination })} />

      <button className="trip-detail__back" onClick={() => navigate(homePath(lang))} aria-label={t.a11y.back}>
        <ArrowLeft size={20} />
      </button>

      <div className="trip-detail__hero">
        <div
          className="trip-detail__hero-bg"
          style={{ backgroundImage: `url(${destination.heroImage})` }}
        ></div>
        <div className="trip-detail__hero-overlay"></div>
        <div className="trip-detail__hero-content">
          <span className="trip-detail__tag">{localized.tag}</span>
          <h1 className="trip-detail__title">{destination.title}</h1>
          <div className="trip-detail__meta">
            <span className="trip-detail__meta-item">
              <Clock size={16} />{localized.duration}
            </span>
            <span className="trip-detail__meta-item">
              <MapPin size={16} />Maroc
            </span>
          </div>
        </div>
      </div>

      <div className="trip-detail__body">
        <div className="trip-detail__main">
          <h2>{t.trip.overview}</h2>
          <p className="trip-detail__overview">{localized.overview}</p>

          <div className="trip-detail__inc-exc">
            <div className="trip-detail__list-section">
              <h3>
                <Check size={18} style={{ color: 'var(--color-secondary)' }} />
                {t.trip.included}
              </h3>
              <div className="trip-detail__list">
                {localized.included.map((item) => (
                  <div key={item} className="trip-detail__list-item trip-detail__list-item--included">
                    <CheckCircle size={14} /><span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="trip-detail__list-section">
              <h3>
                <X size={18} style={{ color: 'var(--color-primary)' }} />
                {t.trip.excluded}
              </h3>
              <div className="trip-detail__list">
                {localized.excluded.map((item) => (
                  <div key={item} className="trip-detail__list-item trip-detail__list-item--excluded">
                    <X size={14} /><span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h2>{t.trip.itinerary}</h2>
          <div className="trip-detail__itinerary">
            <div className="trip-detail__timeline">
              {localized.itinerary.map((step, index) => (
                <div key={index} className="trip-detail__timeline-item">
                  <div className="trip-detail__timeline-dot"></div>
                  <span className="trip-detail__timeline-time">{step.time}</span>
                  <h4 className="trip-detail__timeline-title">{step.title}</h4>
                  <p className="trip-detail__timeline-desc">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <h2>{t.pages.related}</h2>
          <ul className="trip-detail__related">
            {related.map((r) => (
              <li key={r.id}>
                <Link to={tripPath(lang, r.id)}>
                  <img src={r.image} alt={r.title} loading="lazy" decoding="async" width="800" height="600" />
                  <span>{r.title}</span>
                  <small>{(r.i18n[lang] || r.i18n.fr).duration}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <aside className="trip-detail__sidebar">
          <div className="trip-detail__booking">
            <h3 className="trip-detail__booking-title">{t.trip.bookTitle}</h3>
            <form className="trip-detail__booking-form" onSubmit={handleSubmit}>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="book-website">Website</label>
                <input type="text" id="book-website" name="website" tabIndex={-1} autoComplete="off"
                  value={form.website} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="book-name">{t.trip.formName}</label>
                <input type="text" id="book-name" name="name" autoComplete="name" maxLength={100}
                  placeholder={t.trip.formName} value={form.name}
                  onChange={handleChange} required />
              </div>
              <div>
                <label htmlFor="book-email">{t.trip.formEmail}</label>
                <input type="email" id="book-email" name="email" autoComplete="email" maxLength={200}
                  placeholder="email@example.com" value={form.email}
                  onChange={handleChange} required />
              </div>
              <div>
                <label htmlFor="book-phone">{t.trip.formPhone}</label>
                <input type="tel" id="book-phone" name="phone" autoComplete="tel" maxLength={40}
                  placeholder="+33 6 00 00 00 00" value={form.phone}
                  onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="book-travelers">{t.trip.formTravelers}</label>
                <input type="number" id="book-travelers" name="travelers" inputMode="numeric"
                  placeholder="2" min="1" max="30" value={form.travelers}
                  onChange={handleChange} required />
              </div>
              <div>
                <label htmlFor="book-date">{t.trip.formDate}</label>
                <input type="date" id="book-date" name="date" min={today} suppressHydrationWarning
                  value={form.date} onChange={handleChange} required />
              </div>
              <button type="submit" className="btn btn-primary trip-detail__booking-submit" disabled={sending}>
                {sending ? <Loader size={16} className="spinning" /> : <Send size={16} />}{t.trip.bookNow}
              </button>
              {status === 'success' && (
                <p className="contact__status contact__status--success" style={{ marginTop: '0.75rem' }} role="status">
                  {t.trip.successMsg}
                </p>
              )}
              {(status === 'error' || status === 'rateLimit') && (
                <p className="contact__status contact__status--error" style={{ marginTop: '0.75rem' }} role="alert">
                  {status === 'rateLimit' ? t.errors.rateLimit : t.errors.send}
                </p>
              )}
            </form>
          </div>

          <div className="trip-detail__why">
            <h4>{t.trip.whyTitle}</h4>
            <div className="trip-detail__why-list">
              {t.trip.whyItems.map((item) => (
                <div key={item} className="trip-detail__why-item">
                  <CheckCircle size={14} /><span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default TripDetail
