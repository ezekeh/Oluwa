import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { authorized } from '@/lib/ops/auth'

export const dynamic = 'force-dynamic'

/** Sanity webhook target — re-renders all public pages instantly on publish. */
export async function POST(req) {
  if (!authorized(req, process.env.REVALIDATE_SECRET)) {
    return NextResponse.json({ ok: false, error: 'Invalid or missing secret' }, { status: 401 })
  }
  const { document, operation } = await req.json().catch(() => ({}))
  revalidatePath('/', 'layout')
  return NextResponse.json({
    ok: true,
    revalidated: true,
    docType: document?._type ?? 'unknown',
    operation: operation ?? 'unknown',
  })
}

/** Handy for a manual cache flush from a browser or cron. */
export async function GET(req) {
  if (!authorized(req, process.env.REVALIDATE_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  revalidatePath('/', 'layout')
  return NextResponse.json({ ok: true, revalidated: true, at: new Date().toISOString() })
}
