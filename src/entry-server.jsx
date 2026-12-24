import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { LanguageProvider } from './i18n/LanguageContext'
import App from './App.jsx'
import { destinations, circuits } from './data/destinations'
import translations from './i18n/translations'
import { buildMeta } from './seo/meta'
import { LANGS, homePath, tripPath } from './seo/paths'

/** Rendered body HTML for a URL path. */
export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </StaticRouter>,
  )
}

/** Every page that is prerendered, with the head metadata it needs. */
export function getPages() {
  const trips = [...destinations, ...circuits]
  const pages = []
  for (const lang of LANGS) {
    const faq = translations[lang].faq.items.map(({ q, a }) => ({ q, a }))
    pages.push({ url: homePath(lang), kind: 'home', lang, meta: buildMeta({ lang, faq }) })
    for (const trip of trips) {
      pages.push({ url: tripPath(lang, trip.id), kind: 'trip', lang, meta: buildMeta({ lang, trip }) })
    }
  }
  return pages
}

export function getNotFoundPage() {
  return { url: '/__not-found', lang: 'fr', meta: buildMeta({ lang: 'fr', notFound: true }) }
}
