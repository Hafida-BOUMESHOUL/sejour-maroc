import { SITE_URL, LANGS, DEFAULT_LANG, OG_LOCALES, localizedPath, homePath, tripPath } from './paths'

const OG_IMAGE = `${SITE_URL}/og-image.jpg`
const BRAND = 'Golden Morocco Voyage'

const HOME = {
  fr: {
    title: `Voyage au Maroc - Circuits sur mesure | ${BRAND}`,
    description:
      'Agence de voyage locale à Marrakech : circuits sur mesure au Maroc, désert du Sahara, Fès, Chefchaouen, Atlas. Guides locaux, riads de charme, devis gratuit sous 24h.',
  },
  en: {
    title: `Morocco Tours & Travel - Tailor-made Trips | ${BRAND}`,
    description:
      'Local travel agency in Marrakech: tailor-made Morocco tours, Sahara desert trips, Fes, Chefchaouen and the Atlas. Local guides, charming riads, free quote within 24h.',
  },
  es: {
    title: `Viajes a Marruecos - Circuitos a medida | ${BRAND}`,
    description:
      'Agencia de viajes local en Marrakech: circuitos a medida por Marruecos, desierto del Sahara, Fez, Chefchaouen y Atlas. Guías locales y presupuesto gratis en 24h.',
  },
}

const NOT_FOUND = {
  fr: 'Page introuvable',
  en: 'Page not found',
  es: 'Página no encontrada',
}

const HOME_LABEL = { fr: 'Accueil', en: 'Home', es: 'Inicio' }

function alternatesFor(path) {
  return [
    ...LANGS.map((l) => ({ hreflang: l, href: `${SITE_URL}${localizedPath(l, path)}`.replace(/\/$/, '') })),
    { hreflang: 'x-default', href: `${SITE_URL}${localizedPath(DEFAULT_LANG, path)}`.replace(/\/$/, '') },
  ]
}

function withDuration(name, duration) {
  const full = `${name} - ${duration} | ${BRAND}`
  if (full.length <= 70) return full
  // Skip the duration if the trip name already states it (e.g. "13 Jours - ...").
  return `${name} | ${BRAND}`
}

/** Shorten to a search-snippet length at a word boundary. */
export function snippet(text, max = 158) {
  const clean = String(text).replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…'
}

/**
 * Everything that goes in <head> for a page. Used in the browser (Seo component)
 * and at build time (scripts/prerender.mjs), so both always agree.
 *
 * `home` pages accept `faq` (array of { q, a }) to emit FAQPage structured data.
 */
export function buildMeta({ lang, trip, faq, notFound }) {
  const og = OG_LOCALES[lang]

  if (notFound) {
    return {
      lang, title: `${NOT_FOUND[lang]} | ${BRAND}`, description: NOT_FOUND[lang],
      url: SITE_URL, image: OG_IMAGE, ogLocale: og, noindex: true, alternates: [], jsonLd: [],
    }
  }

  if (trip) {
    const loc = trip.i18n[lang] || trip.i18n[DEFAULT_LANG]
    const path = `/trip/${trip.id}`
    const url = `${SITE_URL}${tripPath(lang, trip.id)}`
    return {
      lang,
      title: withDuration(trip.title, loc.duration),
      description: snippet(loc.overview),
      url,
      image: OG_IMAGE,
      ogLocale: og,
      noindex: false,
      alternates: alternatesFor(path),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: trip.title,
          description: loc.overview,
          touristType: loc.tag,
          inLanguage: lang,
          url,
          provider: { '@type': 'TravelAgency', name: BRAND, url: SITE_URL },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: HOME_LABEL[lang], item: `${SITE_URL}${homePath(lang)}`.replace(/\/$/, '') },
            { '@type': 'ListItem', position: 2, name: trip.title, item: url },
          ],
        },
      ],
    }
  }

  const url = `${SITE_URL}${homePath(lang)}`.replace(/\/$/, '')
  const jsonLd = []
  if (faq?.length) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: lang,
      mainEntity: faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    })
  }
  return {
    lang, title: HOME[lang].title, description: HOME[lang].description, url, image: OG_IMAGE,
    ogLocale: og, noindex: false, alternates: alternatesFor('/'), jsonLd,
  }
}
