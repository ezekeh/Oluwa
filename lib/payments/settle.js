import { markPaid, markFailed } from './leads'
import { sendEmail, escapeHtml } from '@/lib/ops/email'
import { siteUrl } from './flutterwave'
import { formatNaira } from './pricing'

export async function settleTransaction({ txRef, status, flutterwaveId, amount, paidAt }) {
  if (!txRef) return { ok: false, error: 'Missing tx_ref' }
  if (status === 'successful' || status === 'succeeded' || status === 'completed' || status === 'paid') {
    const result = await markPaid(txRef, flutterwaveId, amount, paidAt)
    const doc = result.doc
    if (!result.alreadyPaid && doc?.email && (doc.status === 'paid' || result.kind === 'mentorshipPayment')) {
      const isBook = result.kind === 'bookOrder'
      const link = doc.downloadUrl
        ? `${siteUrl()}/api/orders/${encodeURIComponent(txRef)}/download`
        : doc.portalToken
          ? `${siteUrl()}/portal?token=${encodeURIComponent(doc.portalToken)}`
          : `${siteUrl()}/order/success?tx_ref=${encodeURIComponent(txRef)}`
      await sendEmail({
        to: doc.email,
        subject: isBook ? 'Your order is confirmed — Oluwatosin David-Sat' : 'Your mentorship payment is confirmed',
        html: `<p>Hello ${escapeHtml(doc.name || doc.parentName || 'there')},</p>
          <p>We received your payment${amount ? ` of ${escapeHtml(formatNaira(amount))}` : ''}. Thank you!</p>
          <p><a href="${escapeHtml(link)}">${isBook && doc.downloadUrl ? 'Download your book' : 'View your order / portal'}</a></p>
          <p>Warmly,<br/>Oluwatosin David-Sat</p>`,
      })
    }
    return { ok: true, kind: result.kind, status: 'paid' }
  }
  if (status === 'failed' || status === 'cancelled') {
    await markFailed(txRef, flutterwaveId)
    return { ok: true, status: 'failed' }
  }
  return { ok: true, status: status || 'pending' }
}
