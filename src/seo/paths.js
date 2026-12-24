export const SITE_URL = 'https://goldenmoroccovoyage.com'
export const LANGS = ['fr', 'en', 'es']
export const DEFAULT_LANG = 'fr'

export const OG_LOCALES = { fr: 'fr_FR', en: 'en_US', es: 'es_ES' }

/** '/en/trip/fes' -> 'en'; anything without a language prefix is French. */
export function langFromPath(pathname) {
  const first = pathname.split('/')[1]
  return first === 'en' || first === 'es' ? first : DEFAULT_LANG
}

/** '/en/trip/fes' -> '/trip/fes' */
export function stripLang(pathname) {
  const lang = langFromPath(pathname)
  if (lang === DEFAULT_LANG) return pathname || '/'
  return pathname.slice(lang.length + 1) || '/'
}

/** localizedPath('en', '/trip/fes') -> '/en/trip/fes'; localizedPath('fr', '/') -> '/' */
export function localizedPath(lang, path = '/') {
  if (lang === DEFAULT_LANG) return path
  return path === '/' ? `/${lang}` : `/${lang}${path}`
}

export const homePath = (lang) => localizedPath(lang, '/')
export const tripPath = (lang, id) => localizedPath(lang, `/trip/${id}`)
