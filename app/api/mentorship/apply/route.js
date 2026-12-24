import { NextResponse } from 'next/server'
import { sanityReadClient } from '@/lib/sanityServer'
import { createMentorshipApplication, createMentorshipPayment, findFamilyToken, generatePortalToken } from '@/lib/payments/leads'
import { initiatePayment, makeTxRef, siteUrl } from '@/lib/payments/flutterwave'
import { splitInstallments, dueDateAfterMonths } from '@/lib/payments/pricing'
import { allowKey, visitorIp } from '@/lib/rateLimit'

export const runtime = 'nodejs'

const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max)

export async function POST(req) {
  if (!(await allowKey(`apply:${visitorIp(req)}`, 15))) {
    return NextResponse.json({ ok: false, errors: ['Too many applications. Please try again in a few minutes.'] }, { status: 429 })
  }
  try {
    const b = await req.json().catch(() => ({}))
    const name = clean(b.name || b.parentName, 100)
    const email = clean(b.email, 200).toLowerCase()
    const whatsapp = clean(b.whatsapp, 40)
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) {
      return NextResponse.json({ ok: false, errors: ['Please enter your name and a valid email address.'] }, { status: 422 })
    }
    const [programme] = sanityReadClient
      ? await sanityReadClient.fetch(`*[_type == "mentorshipProgramme"][0...1]{ title, pricing }`)
      : [null]
    const pricing = programme?.pricing
    const plan = (pricing?.installments?.length ? pricing.installments : splitInstallments(pricing?.amount || 0, 2))
      .map((i) => ({ amount: Number(i.amount) || 0, dueAfterMonths: Number(i.dueAfterMonths) || 0 }))
    const total = Number(pricing?.amount) || plan.reduce((s, i) => s + i.amount, 0)
    if (!total || total <= 0) {
      return NextResponse.json({ ok: false, errors: ['Mentorship pricing is not set up yet. Please contact us to apply.'] }, { status: 503 })
    }
    const paymentPlan = b.paymentPlan === 'installments' ? 'installments' : 'full'
    const portalToken = (await findFamilyToken(email)) || generatePortalToken()
    const txRef = makeTxRef('MEN')
    const app = await createMentorshipApplication({
      parentName: name, studentName: clean(b.studentName || b.teenName, 100) || undefined,
      studentAge: b.studentAge ?? b.teenAge, email, whatsapp: whatsapp || undefined,
      programme: clean(b.programme || programme?.title, 80), city: clean(b.city, 80) || undefined,
      message: clean(b.message, 2000) || undefined, amount: total, paymentPlan,
      installmentSnapshot: plan, portalToken, txRef,
    })

    const portalUrl = `${siteUrl()}/portal?token=${encodeURIComponent(portalToken)}`
    if (paymentPlan === 'installments') {
      const first = plan[0]
      const payRef = makeTxRef('INS')
      await createMentorshipPayment({
        applicationId: app._id, installmentIndex: 0, amount: first.amount,
        dueDate: dueDateAfterMonths(first.dueAfterMonths), txRef: payRef,
      })
      const payment = await initiatePayment({
        txRef: payRef, amount: first.amount, email, name, phone: whatsapp || undefined,
        redirectUrl: portalUrl, title: 'Mentorship instalment 1',
        meta: { kind: 'mentorship_installment', application: app._id, installmentIndex: 0 },
      })
      return NextResponse.json({ ok: true, applicationId: app._id, portalToken, portalUrl, checkoutUrl: payment.link, txRef: payRef })
    }

    const payment = await initiatePayment({
      txRef, amount: total, email, name, phone: whatsapp || undefined,
      redirectUrl: portalUrl, title: 'Mentorship Programme',
      meta: { kind: 'mentorship', application: app._id },
    })
    return NextResponse.json({ ok: true, applicationId: app._id, portalToken, portalUrl, checkoutUrl: payment.link, txRef })
  } catch (err) {
    console.error('[mentorship/apply]', err?.message || err)
    return NextResponse.json({ ok: false, errors: [err?.message || 'Could not start your application.'] }, { status: 500 })
  }
}
