import { randomUUID } from 'node:crypto'
import { requireWriteClient } from '@/lib/sanityServer'

const now = () => new Date().toISOString()

export async function createBookOrder(input) {
  const c = requireWriteClient()
  return c.create({
    _type: 'bookOrder',
    name: input.name,
    email: input.email,
    whatsapp: input.whatsapp,
    phone: input.phone,
    book: input.bookId ? { _type: 'reference', _ref: input.bookId } : undefined,
    bookTitle: input.bookTitle,
    format: input.format || 'hard',
    copies: input.copies ?? input.quantity ?? 1,
    quantity: input.quantity ?? input.copies ?? 1,
    amount: input.amount,
    city: input.city || input.area,
    state: input.state,
    country: input.country,
    note: input.note,
    txRef: input.txRef,
    downloadUrl: input.downloadUrl,
    status: input.status || 'pending',
    paidAt: input.paidAt,
    submittedAt: now(),
  })
}

export async function createMentorshipApplication(input) {
  const c = requireWriteClient()
  return c.create({
    _type: 'mentorshipApplication',
    parentName: input.parentName || input.name,
    studentName: input.studentName || input.teenName,
    studentAge: input.studentAge ?? input.teenAge,
    email: input.email,
    whatsapp: input.whatsapp,
    phone: input.phone,
    school: input.school,
    programme: input.programme,
    city: input.city,
    message: input.message,
    whyInterested: input.whyInterested || input.message,
    amount: input.amount,
    paymentPlan: input.paymentPlan || 'full',
    installmentPlan: input.installmentSnapshot,
    portalToken: input.portalToken,
    txRef: input.txRef,
    status: 'pending',
    submittedAt: now(),
  })
}

/** Reuse one family token across every application under the same email. */
export async function findFamilyToken(email) {
  const c = requireWriteClient()
  const rows = await c.fetch(`*[_type == "mentorshipApplication" && email == $email && defined(portalToken)][0...1]{ portalToken }`, { email })
  return rows[0]?.portalToken || null
}

export function generatePortalToken() {
  return randomUUID().replace(/-/g, '')
}

/** Create (or reuse) the payment record for an installment, returning the record to charge. */
export async function createMentorshipPayment({ applicationId, installmentIndex, amount, dueDate, txRef }) {
  const c = requireWriteClient()
  const existing = await c.fetch(
    `*[_type == "mentorshipPayment" && application._ref == $app && installmentIndex == $idx && status != "paid"][0...1] | order(_createdAt desc)`,
    { app: applicationId, idx: installmentIndex }
  )
  if (existing.length > 0) {
    const patch = c.patch(existing[0]._id).set({ txRef, amount, status: 'pending' })
    if (dueDate) patch.set({ dueDate })
    await patch.commit()
    return { _id: existing[0]._id }
  }
  return c.create({
    _type: 'mentorshipPayment',
    application: { _type: 'reference', _ref: applicationId },
    installmentIndex,
    amount,
    dueDate,
    txRef,
    status: 'pending',
    _createdAt: now(),
  })
}

export async function createEnquiry(input) {
  const c = requireWriteClient()
  return c.create({
    _type: 'contactEnquiry',
    name: input.name,
    email: input.email,
    whatsapp: input.whatsapp,
    phone: input.phone,
    topic: input.topic || input.subject,
    message: input.message,
    source: input.source || 'website',
    status: 'new',
    submittedAt: now(),
  })
}

export async function findByTxRef(txRef) {
  const c = requireWriteClient()
  for (const type of ['bookOrder', 'mentorshipApplication', 'mentorshipPayment']) {
    const rows = await c.fetch(`*[_type == "${type}" && txRef == $txRef][0...1]`, { txRef })
    if (rows.length > 0) return { kind: type, doc: rows[0] }
  }
  return null
}

/** Recompute an application's status from its installment payments. */
async function rollupApplicationFromPayments(applicationId) {
  const c = requireWriteClient()
  const payments = await c.fetch(`*[_type == "mentorshipPayment" && application._ref == $app]{ status }`, { app: applicationId })
  if (!payments.length) return
  const [programme] = await c.fetch(`*[_type == "mentorshipProgramme"][0...1]{ "planned": count(pricing.installments) }`)
  const planned = programme?.planned || 1
  const paidCount = payments.filter((p) => p.status === 'paid').length
  await c.patch(applicationId).set({
    status: paidCount >= planned ? 'paid' : paidCount > 0 ? 'partially_paid' : 'pending',
  }).commit()
}

/** Idempotent: only stamps paidAt once and notifies on first transition to paid. */
export async function markPaid(txRef, flutterwaveId, amount, paidAt) {
  const c = requireWriteClient()
  const found = await findByTxRef(txRef)
  if (!found) throw new Error('Order not found')
  const alreadyPaid = found.doc.status === 'paid'
  const stamp = paidAt || now()

  if (found.kind === 'mentorshipPayment') {
    const patch = c.patch(found.doc._id).set({ status: 'paid', chargeId: String(flutterwaveId), paidAt: stamp })
    if (amount) patch.set({ amount })
    await patch.commit()
    const ref = found.doc.application?._ref
    if (ref) {
      await rollupApplicationFromPayments(ref)
      const app = await c.fetch(`*[_id == $id][0]{ parentName, email, studentName, whatsapp, portalToken }`, { id: ref })
      if (app) return { kind: found.kind, doc: app, alreadyPaid }
    }
    return { ...found, alreadyPaid }
  }

  const patch = c.patch(found.doc._id).set({ status: 'paid', flutterwaveId, paidAt: stamp })
  if (amount) patch.set({ amount })
  await patch.commit()
  return { ...found, alreadyPaid }
}

export async function markFailed(txRef, flutterwaveId) {
  const c = requireWriteClient()
  const found = await findByTxRef(txRef)
  if (!found) return
  if (found.kind === 'mentorshipPayment') {
    const patch = c.patch(found.doc._id).set({ status: 'failed' })
    if (flutterwaveId) patch.set({ chargeId: String(flutterwaveId) })
    await patch.commit()
    const ref = found.doc.application?._ref
    if (ref) await rollupApplicationFromPayments(ref)
    return
  }
  const patch = c.patch(found.doc._id).set({ status: 'failed' })
  if (flutterwaveId) patch.set({ flutterwaveId })
  await patch.commit()
}

export async function confirmApplication(applicationId) {
  const c = requireWriteClient()
  const [app] = await c.fetch(`*[_type == "mentorshipApplication" && _id == $id][0...1]`, { id: applicationId })
  if (!app) throw new Error('Application not found')
  if (!app.confirmedAt) {
    const confirmedAt = now()
    await c.patch(applicationId).set({ confirmedAt }).commit()
    app.confirmedAt = confirmedAt
  }
  return app
}

export async function markOldPendingAsAbandoned(hours = 24) {
  const c = requireWriteClient()
  const threshold = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
  await c.patch({
    query: `*[_type in ["bookOrder", "mentorshipApplication", "mentorshipPayment"] && status == "pending" && _createdAt < $threshold]`,
    params: { threshold },
  }).set({ status: 'abandoned' }).commit()
}
