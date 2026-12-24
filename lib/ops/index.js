import { requireWriteClient } from '@/lib/sanityServer'
import { sendEmail, escapeHtml } from './email'

const now = () => new Date().toISOString()
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

const APP_FIELDS = `{
  _id, parentName, studentName, studentAge, email, whatsapp, phone, programme,
  status, paymentPlan, amount, portalToken, confirmedAt, welcomeSentAt,
  reminderStage, lastReminderAt, submittedAt, application,
  "payments": *[_type == "mentorshipPayment" && application._ref == ^._id]{ installmentIndex, amount, dueDate, status, txRef }
}`

/** Welcome email to confirmed applications (once). */
export async function runWelcomeStep() {
  const c = requireWriteClient()
  const apps = await c.fetch(`*[_type == "mentorshipApplication" && defined(confirmedAt) && !defined(welcomeSentAt)]${APP_FIELDS}`)
  let sent = 0
  for (const app of apps) {
    const portalUrl = app.portalToken ? `${site()}/portal?token=${encodeURIComponent(app.portalToken)}` : `${site()}/contact`
    const res = await sendEmail({
      to: app.email,
      subject: 'Welcome to the Mentorship Programme — Oluwatosin David-Sat',
      html: `<p>Hello ${escapeHtml(app.parentName || 'there')},</p>
        <p>We're delighted to confirm ${escapeHtml(app.studentName || 'your child')}'s place in the mentorship programme.</p>
        <p>Manage your instalments and see your application here: <a href="${escapeHtml(portalUrl)}">${escapeHtml(portalUrl)}</a></p>
        <p>Warmly,<br/>Oluwatosin David-Sat</p>`,
    })
    if (res.skipped || res.ok) {
      await c.patch(app._id).set({ welcomeSentAt: now() }).commit()
      sent++
    }
  }
  return { checked: apps.length, sent }
}

/** Instalment reminders: 3 days before due, on due date, and 3 days overdue. */
export async function runReminderStep() {
  const c = requireWriteClient()
  const apps = await c.fetch(`*[_type == "mentorshipApplication" && defined(confirmedAt) && status != "paid"]${APP_FIELDS}`)
  const day = 24 * 60 * 60 * 1000
  let sent = 0
  for (const app of apps) {
    const pending = (app.payments || []).filter((p) => p.status !== 'paid' && p.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    if (!pending.length) continue
    const next = pending[0]
    const due = Date.parse(next.dueDate)
    if (Number.isNaN(due)) continue
    const daysUntil = Math.ceil((due - Date.now()) / day)
    const stage = daysUntil > 3 ? 0 : daysUntil >= 0 ? 1 : 2
    if (stage === 0 || (app.reminderStage ?? -1) >= stage) continue
    const portalUrl = app.portalToken ? `${site()}/portal?token=${encodeURIComponent(app.portalToken)}` : `${site()}/contact`
    const when = daysUntil > 0 ? `in ${daysUntil} day${daysUntil === 1 ? '' : 's'}` : daysUntil === 0 ? 'today' : `${Math.abs(daysUntil)} day(s) ago`
    const res = await sendEmail({
      to: app.email,
      subject: `Mentorship instalment ${when} — Oluwatosin David-Sat`,
      html: `<p>Hello ${escapeHtml(app.parentName || 'there')},</p>
        <p>A payment of ₦${Number(next.amount || 0).toLocaleString()} for ${escapeHtml(app.studentName || 'your child')}'s mentorship was due ${when}.</p>
        <p><a href="${escapeHtml(portalUrl)}">Pay your instalment here</a>.</p>`,
    })
    if (res.skipped || res.ok) {
      await c.patch(app._id).set({ reminderStage: stage, lastReminderAt: now() }).commit()
      sent++
    }
  }
  return { checked: apps.length, sent }
}

/** Daily owner digest: new leads, pending payments, unpaid orders. */
export async function runOwnerDigest() {
  const c = requireWriteClient()
  const owner = process.env.OWNER_EMAIL
  if (!owner) return { skipped: true }
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const [orders, apps, payments] = await Promise.all([
    c.fetch(`*[_type == "bookOrder" && _createdAt >= $since] | order(_createdAt desc){ name, bookTitle, amount, status }`, { since: yesterday }),
    c.fetch(`*[_type == "mentorshipApplication" && _createdAt >= $since] | order(_createdAt desc){ parentName, studentName, email }`, { since: yesterday }),
    c.fetch(`*[_type == "mentorshipPayment" && status == "pending"]{ amount, dueDate, "parent": application->parentName, "student": application->studentName, "email": application->email }`),
  ])
  const overdue = payments.filter((p) => p.dueDate && p.dueDate < new Date().toISOString().slice(0, 10))
  const list = (items, label) => items.length
    ? `<ul>${items.map(label).join('')}</ul>`
    : '<p>None</p>'
  const res = await sendEmail({
    to: owner,
    subject: `Daily website digest — ${new Date().toISOString().slice(0, 10)}`,
    html: `<h2>Last 24 hours</h2>
      <h3>Book orders (${orders.length})</h3>
      ${list(orders, (o) => `<li>${escapeHtml(o.name || 'Buyer')} — ${escapeHtml(o.bookTitle || 'Book')} · ₦${Number(o.amount || 0).toLocaleString()} · ${escapeHtml(o.status || 'pending')}</li>`)}
      <h3>Mentorship applications (${apps.length})</h3>
      ${list(apps, (a) => `<li>${escapeHtml(a.parentName || 'Parent')}${a.studentName ? ` — ${escapeHtml(a.studentName)}` : ''} (${escapeHtml(a.email || '')})</li>`)}
      <h3>Overdue instalments (${overdue.length}) · Pending total (${payments.length})</h3>
      ${list(overdue, (p) => `<li>${escapeHtml(p.student || p.parent || 'Family')} — ₦${Number(p.amount || 0).toLocaleString()}, due ${escapeHtml(p.dueDate)} (${escapeHtml(p.email || '')})</li>`)}
      <p><a href="${escapeHtml(site())}/studio">Open Studio</a></p>`,
  })
  return { ok: res.ok ?? res.skipped, orders: orders.length, apps: apps.length, pendingPayments: payments.length, overdue: overdue.length }
}
