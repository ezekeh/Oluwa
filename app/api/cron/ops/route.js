import { NextResponse } from 'next/server'
import { authorized } from '@/lib/ops/auth'
import { runWelcomeStep, runReminderStep, runOwnerDigest } from '@/lib/ops'

export const runtime = 'nodejs'

export async function GET(req) {
  if (!authorized(req, process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  try {
    const [welcome, reminders, digest] = await Promise.all([
      runWelcomeStep(), runReminderStep(), runOwnerDigest(),
    ])
    return NextResponse.json({ ok: true, welcome, reminders, digest })
  } catch (err) {
    console.error('[cron/ops]', err?.message || err)
    return NextResponse.json({ ok: false, error: err?.message }, { status: 500 })
  }
}
