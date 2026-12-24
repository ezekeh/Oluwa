import { NextResponse } from 'next/server'
import { verifyTransactionByRef } from '@/lib/payments/flutterwave'
import { settleTransaction } from '@/lib/payments/settle'
import { findByTxRef } from '@/lib/payments/leads'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req) {
  const txRef = new URL(req.url).searchParams.get('tx_ref') || ''
  if (!txRef) return NextResponse.json({ ok: false, errors: ['Missing tx_ref'] }, { status: 400 })
  try {
    // Free downloads and already-settled orders never need to call Flutterwave.
    const existing = await findByTxRef(txRef)
    if (existing?.doc?.status === 'paid') {
      const d = existing.doc
      return NextResponse.json({
        ok: true,
        kind: existing.kind,
        status: 'paid',
        paymentStatus: 'paid',
        amount: d.amount,
        name: d.name || d.parentName,
        email: d.email,
        bookTitle: d.bookTitle,
        downloadUrl: d.downloadUrl || null,
        portalToken: d.portalToken || null,
      })
    }

    const data = await verifyTransactionByRef(txRef)
    const settled = await settleTransaction({
      txRef,
      status: data?.status,
      flutterwaveId: data?.id,
      amount: data?.amount,
      paidAt: data?.created_at,
    })
    const found = await findByTxRef(txRef)
    return NextResponse.json({
      ok: true,
      kind: found?.kind,
      status: settled.status,
      paymentStatus: found?.doc?.status || settled.status,
      amount: data?.amount ?? found?.doc?.amount,
      name: found?.doc?.name || found?.doc?.parentName,
      email: found?.doc?.email,
      bookTitle: found?.doc?.bookTitle,
      downloadUrl: found?.doc?.downloadUrl || null,
      portalToken: found?.doc?.portalToken || null,
    })
  } catch (err) {
    console.error('[verify]', err?.message || err)
    return NextResponse.json({ ok: false, errors: [err?.message || 'Could not verify payment.'] }, { status: 500 })
  }
}
