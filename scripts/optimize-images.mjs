// Generates web-friendly WebP variants of the source images in src/assets.
// Originals are never modified. Run with: npm run optimize-images
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const srcDir = join(root, 'src', 'assets')
const outDir = join(srcDir, 'optimized')

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()

await mkdir(outDir, { recursive: true })

const files = (await readdir(srcDir, { withFileTypes: true }))
  .filter((e) => e.isFile() && /\.(jpe?g|png)$/i.test(e.name))
  .map((e) => e.name)

let before = 0
let after = 0

for (const file of files) {
  const { name } = parse(file)
  const input = join(srcDir, file)
  const isLogo = /^logo/i.test(name)
  const widths = isLogo ? [256] : [800, 1600]
  const meta = await sharp(input).metadata()
  before += (await sharp(input).toBuffer()).length

  for (const w of widths) {
    const target = Math.min(w, meta.width)
    const out = join(outDir, `${slug(name)}-${w}.webp`)
    const info = await sharp(input)
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: isLogo ? 90 : 76, effort: 5 })
      .toFile(out)
    after += info.size
    console.log(`${file} -> ${slug(name)}-${w}.webp (${target}px, ${(info.size / 1024).toFixed(0)} KB)`)
  }
}

console.log(`\nSource total: ${(before / 1048576).toFixed(1)} MB, optimized total: ${(after / 1048576).toFixed(1)} MB`)

// Social preview (1200x630) and favicon, served from /public.
const publicDir = join(root, 'public')
await sharp(join(srcDir, 'marrakech.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(join(publicDir, 'og-image.jpg'))
await sharp(join(srcDir, 'logo.jpeg'))
  .resize(192, 192, { fit: 'cover' })
  .png()
  .toFile(join(publicDir, 'favicon.png'))
console.log('Wrote public/og-image.jpg and public/favicon.png')