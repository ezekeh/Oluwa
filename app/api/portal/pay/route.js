import { NextResponse } from 'next/server'
import { requireWriteClient } from '@/lib/sanityServer'
import { createMentorshipPayment } from '@/lib/payments/leads'
import { initiatePayment, makeTxRef, siteUrl } from '@/lib/payments/flutterwave'
import { dueDateAfterMonths } from '@/lib/payments/pricing'
import { allowKey, visitorIp } from '@/lib/rateLimit'

export const runtime = 'nodejs'

export async function POST(req) {
  if (!(await allowKey(`portal-pay:${visitorIp(req)}`, 20))) {
    return NextResponse.json({ ok: false, error: 'Too many payment attempts. Please try again in a few minutes.' }, { status: 429 })
  }
  try {
    const b = await req.json().catch(() => ({}))
    const token = String(b.token || '').trim()
    const index = Number(b.installmentIndex)
    if (!token || !Number.isInteger(index) || index < 0) {
      return NextResponse.json({ ok: false, error: 'Invalid portal request.' }, { status: 422 })
    }
    const c = requireWriteClient()
    const [app] = await c.fetch(`*[_type == "mentorshipApplication" && portalToken == $token][0...1]{ _id, parentName, email, whatsapp, status, installmentPlan }`, { token })
    if (!app) return NextResponse.json({ ok: false, error: 'Portal link not found.' }, { status: 404 })
    if (app.status === 'paid') return NextResponse.json({ ok: false, error: 'This programme is already fully paid.' }, { status: 400 })

    const payments = await c.fetch(`*[_type == "mentorshipPayment" && application._ref == $id]{ installmentIndex, status }`, { id: app._id })
    if (payments.some((p) => p.installmentIndex === index && p.status === 'paid')) {
      return NextResponse.json({ ok: false, error: 'This instalment is already paid.' }, { status: 400 })
    }
    const plan = app.installmentPlan?.length ? app.installmentPlan : []
    const item = plan[index]
    if (!item) return NextResponse.json({ ok: false, error: 'Instalment not found.' }, { status: 404 })

    const txRef = makeTxRef('INS')
    await createMentorshipPayment({
      applicationId: app._id, installmentIndex: index, amount: Number(item.amount),
      dueDate: dueDateAfterMonths(Number(item.dueAfterMonths) || 0), txRef,
    })
    const payment = await initiatePayment({
      txRef, amount: Number(item.amount), email: app.email, name: app.parentName,
      phone: app.whatsapp, redirectUrl: `${siteUrl()}/portal?token=${encodeURIComponent(token)}`,
      title: `Mentorship instalment ${index + 1}`,
      meta: { kind: 'mentorship_installment', application: app._id, installmentIndex: index },
    })
    return NextResponse.json({ ok: true, checkoutUrl: payment.link, txRef })
  } catch (err) {
    console.error('[portal/pay]', err?.message || err)
    return NextResponse.json({ ok: false, error: err?.message || 'Could not start instalment payment.' }, { status: 500 })
  }
}
