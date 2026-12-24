import { useEffect } from 'react'

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(selector, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('link')
    document.head.appendChild(el)
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
}

/**
 * Keeps <head> in sync with the current route during client-side navigation.
 * `meta` comes from buildMeta(); on first load the same values are already in the
 * prerendered HTML, so this only rewrites them with identical content.
 * Renders nothing.
 */
function Seo({ meta }) {
  const { title, description, url, image, lang, ogLocale, noindex, alternates, jsonLd } = meta
  const alternatesKey = JSON.stringify(alternates)
  const jsonLdText = JSON.stringify(jsonLd)

  useEffect(() => {
    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    upsertLink('link[rel="canonical"]', { rel: 'canonical', href: url })
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', image)
    upsertMeta('property', 'og:locale', ogLocale)
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', image)
    document.documentElement.lang = lang
  }, [title, description, url, image, lang, ogLocale, noindex])

  useEffect(() => {
    const added = JSON.parse(alternatesKey).map(({ hreflang, href }) => {
      const el = document.createElement('link')
      el.rel = 'alternate'
      el.hreflang = hreflang
      el.href = href
      el.dataset.seo = 'alternate'
      return el
    })
    document.head.querySelectorAll('link[data-seo="alternate"]').forEach((el) => el.remove())
    added.forEach((el) => document.head.appendChild(el))
    return () => added.forEach((el) => el.remove())
  }, [alternatesKey])

  useEffect(() => {
    // Remove JSON-LD that was baked into the prerendered page before adding our own.
    document.head.querySelectorAll('script[data-route-ld]').forEach((el) => el.remove())
    const scripts = JSON.parse(jsonLdText).map((data) => {
      const el = document.createElement('script')
      el.type = 'application/ld+json'
      el.dataset.routeLd = ''
      el.textContent = JSON.stringify(data)
      document.head.appendChild(el)
      return el
    })
    return () => scripts.forEach((el) => el.remove())
  }, [jsonLdText])

  return null
}

export default Seo
