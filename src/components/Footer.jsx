import { Link } from 'react-router-dom'
import { Globe, Camera, MessageCircle } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import { destinations, circuits } from '../data/destinations'
import { tripPath, LANGS } from '../seo/paths'
import logoDark from '../assets/optimized/logo-dark-mode-256.webp'
import './Footer.css'

const LANG_NAMES = { fr: 'Français', en: 'English', es: 'Español' }

function Footer() {
  const { t, lang, pathFor } = useLanguage()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__about">
            <div className="footer__brand">
              <img src={logoDark} alt="Golden Morocco Voyage" className="footer__brand-logo" width="40" height="40" />
              Golden Morocco Voyage
            </div>
            <p className="footer__desc">{t.footer.desc}</p>
            <div className="footer__social">
              <a href="#" className="footer__social-link" aria-label="Facebook">
                <Globe size={18} />
              </a>
              <a href="#" className="footer__social-link" aria-label="Instagram">
                <Camera size={18} />
              </a>
              <a href="#" className="footer__social-link" aria-label="WhatsApp">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer__heading">{t.footer.destinations}</h4>
            <ul className="footer__links">
              {destinations.map((d) => (
                <li key={d.id}>
                  <Link to={tripPath(lang, d.id)} className="footer__link">{d.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">{t.pages.allTrips}</h4>
            <ul className="footer__links">
              {circuits.map((c) => (
                <li key={c.id}>
                  <Link to={tripPath(lang, c.id)} className="footer__link">{c.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">{t.footer.links}</h4>
            <ul className="footer__links">
              <li><a href="#apropos" className="footer__link">{t.nav.about}</a></li>
              <li><a href="#services" className="footer__link">{t.nav.services}</a></li>
              <li><a href="#temoignages" className="footer__link">{t.nav.testimonials}</a></li>
              <li><a href="#faq" className="footer__link">{t.pages.faqLink}</a></li>
              <li><a href="#contact" className="footer__link">{t.nav.contact}</a></li>
            </ul>
            <h4 className="footer__heading" style={{ marginTop: '1.5rem' }}>{t.footer.contact}</h4>
            <ul className="footer__links">
              <li><a href="tel:+212661248503" className="footer__link">+212 661 248 503</a></li>
              <li><a href="mailto:contact@goldenmoroccovoyage.com" className="footer__link">contact@goldenmoroccovoyage.com</a></li>
              <li><span className="footer__link">Marrakech, Maroc</span></li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>{t.footer.copyright}</span>
          <nav aria-label="Languages" className="footer__langs">
            {LANGS.map((code) => (
              <Link
                key={code}
                to={pathFor(code)}
                lang={code}
                hrefLang={code}
                className="footer__link"
                aria-current={code === lang ? 'true' : undefined}
              >
                {LANG_NAMES[code]}
              </Link>
            ))}
          </nav>
          <span>{t.footer.madeIn}</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
