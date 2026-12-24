// Runs after the client build (dist/) and the server build (dist-ssr/).
// Renders every page to static HTML so crawlers and link previews get real content:
//   /, /en, /es                     home page in each language
//   /trip/<id>, /en/trip/<id>, ...  every trip in each language
//   404.html                        served by the host for unknown URLs
// Also writes sitemap.xml with hreflang alternates for each page.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, 'dist')
const SITE = 'https://goldenmoroccovoyage.com'

const { render, getPages, getNotFoundPage } = await import(
  pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href
)

const template = await readFile(join(dist, 'index.html'), 'utf8')

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function replaceOnce(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`Template is missing ${pattern}`)
  return html.replace(pattern, () => replacement)
}

function buildHtml(page) {
  const { meta, lang } = page
  const body = render(page.url)
  let html = template
  html = replaceOnce(html, /<html lang="\w+"/, `<html lang="${lang}"`)
  html = replaceOnce(html, /<title>.*?<\/title>/s, `<title>${esc(meta.title)}</title>`)
  html = replaceOnce(html, /<meta name="description" content=".*?" \/>/s, `<meta name="description" content="${esc(meta.description)}" />`)
  html = replaceOnce(html, /<meta name="robots" content=".*?" \/>/, `<meta name="robots" content="${meta.noindex ? 'noindex, nofollow' : 'index, follow'}" />`)
  html = replaceOnce(html, /<link rel="canonical" href=".*?" \/>/, `<link rel="canonical" href="${meta.url}" />`)
  html = replaceOnce(html, /<meta property="og:title" content=".*?" \/>/s, `<meta property="og:title" content="${esc(meta.title)}" />`)
  html = replaceOnce(html, /<meta property="og:description" content=".*?" \/>/s, `<meta property="og:description" content="${esc(meta.description)}" />`)
  html = replaceOnce(html, /<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${meta.url}" />`)
  html = replaceOnce(html, /<meta property="og:locale" content=".*?" \/>\s*<meta property="og:locale:alternate" content=".*?" \/>\s*<meta property="og:locale:alternate" content=".*?" \/>/s, `<meta property="og:locale" content="${meta.ogLocale}" />`)
  html = replaceOnce(html, /<meta name="twitter:title" content=".*?" \/>/s, `<meta name="twitter:title" content="${esc(meta.title)}" />`)
  html = replaceOnce(html, /<meta name="twitter:description" content=".*?" \/>/s, `<meta name="twitter:description" content="${esc(meta.description)}" />`)

  const extraHead =
    meta.alternates
      .map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" data-seo="alternate" />`)
      .join('\n    ') +
    meta.jsonLd
      .map((d) => `\n    <script type="application/ld+json" data-route-ld>${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
      .join('')
  html = replaceOnce(html, /<\/head>/, `${extraHead}\n  </head>`)
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`)
  return html
}

async function writePage(url, html) {
  const dir = url === '/' ? dist : join(dist, ...url.split('/').filter(Boolean))
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'index.html'), html)
}

const pages = getPages()
for (const page of pages) await writePage(page.url, buildHtml(page))

const notFound = getNotFoundPage()
await writeFile(join(dist, '404.html'), buildHtml(notFound))

// ---- sitemap with hreflang alternates ----
const today = new Date().toISOString().slice(0, 10)
const byKey = new Map()
for (const p of pages) {
  const key = p.kind === 'home' ? '/' : p.url.replace(/^\/(en|es)/, '')
  if (!byKey.has(key)) byKey.set(key, [])
  byKey.get(key).push(p)
}
const entries = []
for (const [key, group] of byKey) {
  const alternates = group[0].meta.alternates
  for (const p of group) {
    entries.push(
      `  <url>\n    <loc>${p.meta.url}</loc>\n    <lastmod>${today}</lastmod>\n` +
        `    <changefreq>${key === '/' ? 'weekly' : 'monthly'}</changefreq>\n` +
        `    <priority>${key === '/' ? (p.lang === 'fr' ? '1.0' : '0.9') : '0.8'}</priority>\n` +
        alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`).join('\n') +
        `\n  </url>`,
    )
  }
}
await writeFile(
  join(dist, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    entries.join('\n') +
    '\n</urlset>\n',
)

console.log(`prerender: ${pages.length} pages, 404.html and sitemap.xml (${SITE}) written`)
