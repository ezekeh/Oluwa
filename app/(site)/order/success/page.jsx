import { siteMetadata } from '@/lib/metadata'
import { verifyTransactionByRef } from '@/lib/payments/flutterwave'
import { settleTransaction } from '@/lib/payments/settle'
import { findByTxRef } from '@/lib/payments/leads'
import { formatNaira } from '@/lib/payments/pricing'
import '@/styles/site.css'
import '@/styles/books.css' // .steps and .order-alt used below

export const dynamic = 'force-dynamic'
export const generateMetadata = () => siteMetadata(null, { title: 'Order status' })

export default async function OrderSuccessPage({ searchParams }) {
  const { tx_ref: txRef, download } = await searchParams
  let status = 'unknown'
  let amount = null
  let found = null
  let downloadUrl = typeof download === 'string' && /^https:\/\//i.test(download) ? download : null
  let portalToken = null

  if (txRef) {
    try {
      found = await findByTxRef(String(txRef))
      // Free downloads and already-settled orders skip the payment gateway entirely.
      if (found?.doc?.status === 'paid') {
        status = 'paid'
        amount = found.doc.amount
        downloadUrl = found.doc.downloadUrl || downloadUrl
        portalToken = found.doc.portalToken || null
      } else {
        const data = await verifyTransactionByRef(String(txRef))
        const settled = await settleTransaction({
          txRef: String(txRef),
          status: data?.status,
          flutterwaveId: data?.id,
          amount: data?.amount,
          paidAt: data?.created_at,
        })
        status = settled.status
        amount = data?.amount
        found = await findByTxRef(String(txRef))
        downloadUrl = found?.doc?.downloadUrl || downloadUrl
        portalToken = found?.doc?.portalToken || null
      }
    } catch {
      // Verification can be retried; show a friendly pending state rather than an error page.
      status = 'pending'
    }
  }

  const paid = status === 'paid'
  return (
    <main className="section" style={{ paddingTop: 'clamp(80px, 14vh, 160px)', minHeight: '70vh' }}>
      <div className="panel" style={{ maxWidth: 680, margin: '0 auto', padding: 'clamp(28px, 5vw, 56px)' }}>
        <p className="eyebrow">Order status</p>
        <h1 className="h1" style={{ marginBottom: 16 }}>
          {paid ? 'Thank you — your payment is confirmed!' : status === 'failed' ? 'Your payment did not go through' : 'We’re confirming your payment'}
        </h1>
        <p className="lede">
          {paid
            ? 'We’ve received your order and sent a confirmation to your email.'
            : status === 'failed'
              ? 'No charge was completed. You can try again from the bookshop or contact us on WhatsApp.'
              : 'This can take a few moments. Refresh this page shortly, or check your email for confirmation.'}
        </p>
        {amount != null && <p className="order-alt">Amount: <b>{formatNaira(amount)}</b></p>}
        {txRef && <p className="order-alt">Reference: <code>{String(txRef)}</code></p>}
        <div className="actions" style={{ marginTop: 28 }}>
          {paid && downloadUrl && (
            <a
              className="btn btn--sun"
              href={found ? `/api/orders/${encodeURIComponent(String(txRef))}/download` : downloadUrl}
            >
              Download your book
            </a>
          )}
          {portalToken && <a className="btn btn--dark" href={`/portal?token=${encodeURIComponent(portalToken)}`}>Open family portal</a>}
          <a className="btn btn--ghost" href="/books">Back to books</a>
        </div>
      </div>
    </main>
  )
}
