// Sanity checks on the built site. Run after `npm run build`: npm run check
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const problems = []

function pages(dir = dist, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) pages(p, out)
    else if (e.name.endsWith('.html')) out.push(p)
  }
  return out
}

for (const file of pages()) {
  const rel = file.slice(dist.length + 1)
  const html = readFileSync(file, 'utf8')
  const is404 = rel === '404.html'
  const get = (re) => html.match(re)?.[1] ?? ''

  const title = get(/<title>(.*?)<\/title>/s)
  const desc = get(/<meta name="description" content="(.*?)" \/>/s)
  if (!title) problems.push(`${rel}: missing <title>`)
  if (title.length > 80) problems.push(`${rel}: title is ${title.length} chars`)
  if (!is404 && (desc.length < 70 || desc.length > 170)) problems.push(`${rel}: description is ${desc.length} chars`)
  if (!/<h1[ >]/.test(html)) problems.push(`${rel}: no <h1> in prerendered HTML`)
  if ((html.match(/<h1[ >]/g) || []).length > 1) problems.push(`${rel}: more than one <h1>`)
  if (!is404 && !/<link rel="canonical" href="https:\/\/goldenmoroccovoyage\.com[^"]*"/.test(html)) problems.push(`${rel}: bad canonical`)
  if (!is404 && (html.match(/hreflang="/g) || []).length < 4) problems.push(`${rel}: hreflang alternates missing`)
  if (!is404 && /noindex/.test(html)) problems.push(`${rel}: unexpected noindex`)
  if (is404 && !/noindex/.test(html)) problems.push(`${rel}: 404 page must be noindex`)

  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    if (!existsSync(join(dist, decodeURIComponent(m[1])))) problems.push(`${rel}: missing asset ${m[1]}`)
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    try { JSON.parse(m[1]) } catch { problems.push(`${rel}: invalid JSON-LD`) }
  }
}

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
for (const m of sitemap.matchAll(/<loc>https:\/\/goldenmoroccovoyage\.com([^<]*)<\/loc>/g)) {
  const path = m[1] || '/'
  const file = join(dist, ...path.split('/').filter(Boolean), 'index.html')
  if (!existsSync(file)) problems.push(`sitemap lists ${path} but no page exists`)
}

console.log(`checked ${pages().length} pages, ${(sitemap.match(/<url>/g) || []).length} sitemap URLs`)
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('dist looks good')
