import { NextResponse } from 'next/server'
import { requireWriteClient } from '@/lib/sanityServer'

export const runtime = 'nodejs'

export async function GET(_req, { params }) {
  const { txRef } = await params
  try {
    const c = requireWriteClient()
    const rows = await c.fetch(`*[_type in ["bookOrder", "mentorshipPayment"] && txRef == $txRef][0...1]{ status, downloadUrl, "bookUrl": *[_type == "book" && _id == ^.book._ref][0].softCopyUrl }`, { txRef })
    const order = rows[0]
    if (!order || order.status !== 'paid') {
      return NextResponse.json({ ok: false, error: 'This order has not been paid for yet.' }, { status: 403 })
    }
    const url = order.downloadUrl || order.bookUrl
    if (!url) return NextResponse.json({ ok: false, error: 'No download is attached to this order.' }, { status: 404 })
    return NextResponse.redirect(url)
  } catch (err) {
    console.error('[download]', err?.message || err)
    return NextResponse.json({ ok: false, error: err?.message || 'Download unavailable' }, { status: 500 })
  }
}
