import { NextResponse } from 'next/server'
import { authorized } from '@/lib/ops/auth'
import { confirmApplication } from '@/lib/payments/leads'
import { runWelcomeStep } from '@/lib/ops'

export const runtime = 'nodejs'

export async function POST(req) {
  if (!authorized(req, process.env.CRON_SECRET, process.env.REVALIDATE_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  try {
    const { applicationId } = await req.json().catch(() => ({}))
    if (applicationId) await confirmApplication(String(applicationId))
    const welcome = await runWelcomeStep()
    return NextResponse.json({ ok: true, welcome })
  } catch (err) {
    console.error('[ops/confirm]', err?.message || err)
    return NextResponse.json({ ok: false, error: err?.message }, { status: 500 })
  }
}
