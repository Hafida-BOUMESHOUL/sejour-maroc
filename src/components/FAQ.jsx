import { useLanguage } from '../i18n/useLanguage'
import './FAQ.css'

function FAQ() {
  const { t } = useLanguage()

  return (
    <section className="faq section" id="faq">
      <div className="container">
        <div className="faq__header">
          <h2 className="section-title">{t.faq.title}</h2>
          <p className="section-subtitle" style={{ margin: '0.5rem auto 0' }}>{t.faq.subtitle}</p>
        </div>
        <div className="faq__list">
          {t.faq.items.map((item) => (
            <details className="faq__item" key={item.q}>
              <summary className="faq__question">{item.q}</summary>
              <p className="faq__answer">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQ
