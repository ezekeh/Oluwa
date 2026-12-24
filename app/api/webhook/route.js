import { NextResponse } from 'next/server'
import { verifyWebhookHash } from '@/lib/payments/flutterwave'
import { settleTransaction } from '@/lib/payments/settle'

export const runtime = 'nodejs'

export async function POST(req) {
  const raw = await req.text()
  if (!verifyWebhookHash(req, raw)) {
    return NextResponse.json({ ok: false, error: 'Invalid webhook hash' }, { status: 401 })
  }
  try {
    const body = JSON.parse(raw || '{}')
    const data = body?.data || {}
    // V3 uses `tx_ref`; V4 uses `reference` (and echoes `tx_ref` in meta).
    const result = await settleTransaction({
      txRef: data.tx_ref || data.reference || data.meta?.tx_ref,
      status: data.status,
      flutterwaveId: data.id,
      amount: data.amount,
      paidAt: undefined,
    })
    return NextResponse.json(result)
  } catch (err) {
    console.error('[webhook]', err?.message || err)
    return NextResponse.json({ ok: false, error: err?.message || 'Webhook failed' }, { status: 500 })
  }
}
