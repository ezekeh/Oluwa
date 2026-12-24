// Resend email helper. Soft-skips when RESEND_API_KEY / RESEND_FROM aren't set,
// so adding notifications never breaks checkout or form submissions.
const BASE = 'https://api.resend.com/emails'

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM)
}

export async function sendEmail({ to, subject, html, text }) {
  if (!emailConfigured() || !to) return { skipped: true }
  try {
    const res = await fetch(BASE, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: [to],
        subject,
        html: html || text,
        text: text || undefined,
      }),
      cache: 'no-store',
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      console.error(`[email] Resend failed (${res.status}):`, body)
      return { ok: false }
    }
    return { ok: true }
  } catch (err) {
    console.error('[email] Could not send:', err?.message || err)
    return { ok: false }
  }
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}
