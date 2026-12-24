import { NextResponse } from 'next/server'
import { authorized } from '@/lib/ops/auth'
import { markOldPendingAsAbandoned } from '@/lib/payments/leads'

export const runtime = 'nodejs'

export async function GET(req) {
  if (!authorized(req, process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  try {
    await markOldPendingAsAbandoned(24)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[cron/mark-abandoned]', err?.message || err)
    return NextResponse.json({ ok: false, error: err?.message }, { status: 500 })
  }
}
