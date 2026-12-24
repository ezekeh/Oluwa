// Prices in Sanity are editor-friendly strings like "₦7,500" (or blank = ask on WhatsApp).
export function priceToNumber(raw) {
  if (raw === null || raw === undefined || raw === '') return null
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? raw : null
  const s = String(raw).trim()
  if (/^(free|₦0|0)$/i.test(s)) return 0
  const digits = s.replace(/[^\d.]/g, '')
  if (!digits) return null
  const n = Number(digits)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function formatNaira(amount) {
  return `₦${Number(amount || 0).toLocaleString('en-NG')}`
}

export function dueDateAfterMonths(months) {
  const d = new Date()
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

export function splitInstallments(total, count = 2) {
  const each = Math.round((Number(total) / count) * 100) / 100
  const out = []
  for (let i = 0; i < count; i++) {
    out.push({
      installmentIndex: i,
      amount: i === count - 1 ? Math.round((Number(total) - each * (count - 1)) * 100) / 100 : each,
      dueAfterMonths: i,
    })
  }
  return out
}
