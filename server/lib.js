const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c])
}

// Collapse control characters and newlines so values are safe in email headers.
export function singleLine(value) {
  // eslint-disable-next-line no-control-regex
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim()
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function text(value, max) {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const s = String(value).trim()
  return s.length > max ? null : s
}

/**
 * Validate and normalise a form payload.
 * `rules` maps field name -> { type, required, max }.
 * Returns { ok: true, data } or { ok: false, errors: { field: reason } }.
 */
export function validate(body, rules) {
  const errors = {}
  const data = {}
  const input = body && typeof body === 'object' ? body : {}

  for (const [field, rule] of Object.entries(rules)) {
    const raw = input[field]

    if (rule.type === 'int') {
      const n = Number(raw)
      if (raw === undefined || raw === '' || raw === null) {
        if (rule.required) errors[field] = 'required'
        continue
      }
      if (!Number.isInteger(n) || n < rule.min || n > rule.max) errors[field] = 'invalid'
      else data[field] = n
      continue
    }

    const s = text(raw, rule.max ?? 200)
    if (s === null) {
      errors[field] = 'invalid'
      continue
    }
    if (!s) {
      if (rule.required) errors[field] = 'required'
      continue
    }
    if (rule.type === 'email' && !EMAIL_RE.test(s)) errors[field] = 'invalid'
    else if (rule.type === 'date') {
      const d = new Date(`${s}T00:00:00Z`)
      if (!DATE_RE.test(s) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) {
        errors[field] = 'invalid'
      } else data[field] = s
    } else data[field] = s
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data }
}

export function renderTable(title, rows) {
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">${escapeHtml(label)}</td>` +
        `<td style="padding:8px;border:1px solid #ddd;white-space:pre-wrap;">${escapeHtml(value)}</td></tr>`,
    )
    .join('')
  return (
    `<h2>${escapeHtml(title)}</h2>` +
    `<table style="border-collapse:collapse;width:100%;max-width:600px;">${cells}</table>`
  )
}
