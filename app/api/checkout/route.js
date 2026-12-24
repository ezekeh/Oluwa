import { NextResponse } from 'next/server'
import { sanityReadClient } from '@/lib/sanityServer'
import { createBookOrder } from '@/lib/payments/leads'
import { initiatePayment, makeTxRef, siteUrl } from '@/lib/payments/flutterwave'
import { priceToNumber } from '@/lib/payments/pricing'
import { allowKey, visitorIp } from '@/lib/rateLimit'

export const runtime = 'nodejs'

const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max)

async function resolveDownloadUrl(book) {
  const assetRef = book?.softCopyFile?.asset?._ref
  if (assetRef && sanityReadClient) {
    try {
      const [asset] = await sanityReadClient.fetch(`*[_id == $id][0...1]{ url }`, { id: assetRef })
      if (asset?.url) return asset.url
    } catch (err) {
      console.error('[checkout] Could not resolve soft copy asset:', err?.message || err)
    }
  }
  return book?.softCopyUrl || undefined
}

export async function POST(req) {
  if (!(await allowKey(`checkout:${visitorIp(req)}`, 15))) {
    return NextResponse.json({ ok: false, errors: ['Too many checkout attempts. Please try again in a few minutes.'] }, { status: 429 })
  }
  try {
    const body = await req.json().catch(() => ({}))
    const bookId = clean(body.bookId, 80)
    const format = body.format === 'soft' ? 'soft' : 'hard'
    const copies = Math.max(1, Math.min(100, Math.round(Number(body.copies) || 1)))
    const name = clean(body.name, 100)
    const email = clean(body.email, 200).toLowerCase()
    const whatsapp = clean(body.whatsapp, 40)
    if (!bookId || !name || !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) {
      return NextResponse.json({ ok: false, errors: ['Please provide your name, a valid email and a book.'] }, { status: 422 })
    }

    const book = sanityReadClient
      ? await sanityReadClient.fetch(`*[_type == "book" && _id == $id][0]`, { id: bookId })
      : null
    if (!book || book.available === false) {
      return NextResponse.json({ ok: false, errors: ['This book is not currently available online.'] }, { status: 404 })
    }

    const basePrice = priceToNumber(format === 'soft' ? book.softCopyPrice ?? book.price : book.hardCopyPrice ?? book.price)
    const isFree = format === 'soft' && basePrice === 0
    if (basePrice === null || basePrice < 0 || (basePrice === 0 && !isFree)) {
      return NextResponse.json({ ok: false, errors: [`The ${format} copy is not available for online payment. Please order on WhatsApp instead.`] }, { status: 400 })
    }

    const amount = isFree ? 0 : basePrice * copies
    const txRef = makeTxRef('ODS')
    const downloadUrl = format === 'soft' ? await resolveDownloadUrl(book) : undefined
    const order = {
      name, email, whatsapp: whatsapp || undefined,
      bookId: book._id, bookTitle: book.title, format, copies, amount,
      city: clean(body.city, 80) || undefined, note: clean(body.note, 1000) || undefined,
      txRef, downloadUrl,
    }

    // Free download: never let a lead-save failure block delivery of the file.
    if (isFree) {
      let saved = true
      try {
        await createBookOrder({ ...order, status: 'paid', paidAt: new Date().toISOString() })
      } catch (err) {
        saved = false
        console.error('[checkout] Free download: could not save lead:', err?.message || err)
      }
      return NextResponse.json({
        ok: true, free: true, saved, downloadUrl, txRef,
        successUrl: `${siteUrl()}/order/success?tx_ref=${encodeURIComponent(txRef)}${downloadUrl ? `&download=${encodeURIComponent(downloadUrl)}` : ''}`,
      })
    }

    await createBookOrder(order)
    const payment = await initiatePayment({
      txRef, amount, email, name, phone: whatsapp || undefined,
      redirectUrl: `${siteUrl()}/order/success?tx_ref=${encodeURIComponent(txRef)}`,
      title: `${book.title} (${format === 'hard' ? 'Hard copy' : 'Soft copy'})`,
      meta: { kind: 'book', book: book.title, format, copies },
    })
    return NextResponse.json({ ok: true, checkoutUrl: payment.link, txRef })
  } catch (err) {
    console.error('[checkout]', err?.message || err)
    return NextResponse.json({ ok: false, errors: [err?.message || 'Could not start checkout.'] }, { status: 500 })
  }
}
