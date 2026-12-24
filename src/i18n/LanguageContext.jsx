import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import translations from './translations'
import { LanguageContext } from './useLanguage'
import { langFromPath, localizedPath, stripLang } from '../seo/paths'

/**
 * The language is part of the URL (/, /en, /es), so every language has its own
 * crawlable address. There is no stored preference and no automatic redirect.
 */
export function LanguageProvider({ children }) {
  const { pathname } = useLocation()
  const lang = langFromPath(pathname)

  const value = useMemo(() => {
    const base = stripLang(pathname)
    return {
      lang,
      t: translations[lang],
      /** URL of the current page in another language. */
      pathFor: (target) => localizedPath(target, base),
    }
  }, [lang, pathname])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
