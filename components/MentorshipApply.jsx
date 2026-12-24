'use client'
// The coaching application ("Apply or book a session"). The form follows the
// "I’m interested in" choice, so each visitor is only asked what applies to them:
//  • the 365-day mentorship (the first option in the editor): shows the fee and a payment
//    plan, then goes on to pay online (Flutterwave, through /api/mentorship/apply);
//  • parent counselling (the second option): a session request, no payment;
//  • a school or organisation programme, or anything else: an enquiry, no payment.
// Requests without payment are saved under Form submissions → Mentorship requests.
// If mentorship pricing isn't set in the editor yet, a mentorship application is saved there too.
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FORMS, validate } from '@/lib/forms'
import { submitForm } from '@/lib/submitForm'
import { formatNaira, splitInstallments } from '@/lib/payments/pricing'
import { mailto, whatsappLink } from '@/lib/links'
import { Field, ContactFields, Consent, FieldErrors, Honeypot, ThanksCard } from './Forms'

const KIND = 'mentorshipRequest'

// The editor keeps the mentorship first and parent counselling second
// (the "Apply now" / "Book a session" buttons on the page rely on that order too).
function kindOf(programme, programmes) {
  const i = programmes.indexOf(programme)
  if (i <= 0) return 'mentorship'
  if (i === 1) return 'parents'
  return /school|organi[sz]|church|group|company|corporate/i.test(programme) ? 'organisation' : 'other'
}

// What the form asks and says for each kind of request.
const COPY = {
  mentorship: {
    teen: { name: 'Teenager’s first name', age: 'Teenager’s age', placeholder: 'If applying for a teen' },
    message: 'What would you like help with?',
    placeholder: 'A few lines about your teenager and what you’re hoping for…',
    submit: 'Send application',
    thanks: FORMS[KIND].thanks,
  },
  parents: {
    teen: { name: 'Your teenager’s first name', age: 'Their age', placeholder: 'Optional' },
    message: 'What would you like to talk through?',
    placeholder: 'A few lines about what you’re seeing at home and where you’d like help…',
    submit: 'Book a session',
    thanks: { title: 'Thank you, your request is in!', text: 'We’ll get back to you on WhatsApp or email to arrange your session.' },
  },
  organisation: {
    nameLabel: 'Your name',
    message: 'Tell us about your school or organisation',
    placeholder: 'Its name, roughly how many students, and what you have in mind…',
    submit: 'Send enquiry',
    thanks: { title: 'Thank you for your enquiry!', text: 'We’ll get back to you on WhatsApp or email to plan the next step.' },
  },
  other: {
    teen: { name: 'Teenager’s first name', age: 'Teenager’s age', placeholder: 'If it’s for a teen' },
    message: 'What would you like help with?',
    placeholder: 'A few lines about your teenager, your family or your school…',
    submit: 'Send request',
    thanks: FORMS[KIND].thanks,
  },
}

// The same plan the server charges (app/api/mentorship/apply): the instalments set in the
// editor, or the fee split in two. Null when no fee is set yet.
function planFrom(pricing) {
  const parts = (pricing?.installments?.length ? pricing.installments : splitInstallments(pricing?.amount || 0, 2))
    .map((p) => ({ amount: Number(p.amount) || 0, dueAfterMonths: Number(p.dueAfterMonths) || 0 }))
  const total = Number(pricing?.amount) || parts.reduce((sum, p) => sum + p.amount, 0)
  return total > 0 ? { total, parts, note: pricing?.note } : null
}

const months = (n) => `${n} month${n === 1 ? '' : 's'}`
const schedule = (parts) =>
  parts
    .map((p, i) => `${formatNaira(p.amount)} ${i === 0 ? 'today' : p.dueAfterMonths > 0 ? `after ${months(p.dueAfterMonths)}` : 'later'}`)
    .join(', then ') + '.'

export function MentorshipApply({ programmes = [], pricing, contact = {} }) {
  const pathname = usePathname()
  const formRef = useRef(null)
  const thanksRef = useRef(null)
  const [programme, setProgramme] = useState(programmes[0] || '')
  const [paymentPlan, setPaymentPlan] = useState('full')
  const [state, setState] = useState({ status: 'idle', errors: {} })

  const kind = kindOf(programme, programmes)
  const copy = COPY[kind]
  const plan = kind === 'mentorship' ? planFrom(pricing) : null
  const canSplit = plan?.parts.length > 1
  const busy = state.status === 'busy'

  // The browser may bring back an earlier choice (e.g. after pressing Back): follow it.
  useEffect(() => {
    const chosen = formRef.current?.elements.programme?.value
    if (chosen) setProgramme(chosen)
  }, [])

  // Move the cursor to the first field that needs fixing, or to the thank-you message.
  useEffect(() => {
    const target =
      state.status === 'invalid' ? formRef.current?.querySelector('[aria-invalid="true"]')
      : state.status === 'done' ? thanksRef.current
      : null
    if (!target) return
    ;(target.closest('.field, .check') || target).scrollIntoView({ block: 'center' })
    target.focus({ preventScroll: true })
  }, [state])

  // Clear a field's message as soon as the visitor starts fixing it.
  const onInput = (e) => {
    const name = e.target.name
    if (name && state.errors?.[name]) {
      const { [name]: _, ...rest } = state.errors
      setState((s) => ({ ...s, errors: rest }))
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    const { errors } = validate(KIND, Object.fromEntries(data))
    if (Object.keys(errors).length) return setState({ status: 'invalid', errors })
    setState({ status: 'busy', errors: {} })
    data.set('page', pathname || '/coaching')
    try {
      if (plan) {
        const res = await fetch('/api/mentorship/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            programme: String(data.get('programme') || ''),
            name: String(data.get('name') || ''),
            email: String(data.get('email') || ''),
            whatsapp: String(data.get('whatsapp') || ''),
            teenName: String(data.get('teenName') || ''),
            teenAge: data.get('teenAge') ? Number(data.get('teenAge')) : undefined,
            city: String(data.get('city') || ''),
            message: String(data.get('message') || ''),
            paymentPlan: canSplit ? paymentPlan : 'full',
          }),
        })
        const out = await res.json().catch(() => ({}))
        if (out?.ok && out.checkoutUrl) return void (window.location.href = out.checkoutUrl)
        if (out?.ok && out.portalUrl) return void (window.location.href = out.portalUrl)
        if (res.status !== 503) {
          return setState({ status: 'error', errors: {}, message: out?.errors?.join(' ') || out?.error || 'Could not start your application. Please try again.' })
        }
        // Pricing isn't set up on the server yet: save the application as a request instead.
      }
      const res = await submitForm(data)
      if (res?.ok) setState({ status: 'done', errors: {} })
      else if (res?.errors) setState({ status: 'invalid', errors: res.errors })
      else setState({ status: 'error', errors: {}, message: res?.message })
    } catch {
      setState({ status: 'error', errors: {} })
    }
  }

  if (state.status === 'done') {
    return <ThanksCard ref={thanksRef} title={copy.thanks.title} text={copy.thanks.text} />
  }

  return (
    <FieldErrors value={state.errors || {}}>
      <form ref={formRef} className="form" noValidate onSubmit={onSubmit} onInput={onInput} onChange={onInput} aria-busy={busy}>
        <input type="hidden" name="form" value={KIND} />
        <Honeypot />
        <Field name="programme" label="I’m interested in" options={programmes} required full onChange={(e) => setProgramme(e.target.value)} />
        <ContactFields nameLabel={copy.nameLabel} />
        {copy.teen && <Field name="teenName" label={copy.teen.name} placeholder={copy.teen.placeholder} />}
        {copy.teen && <Field name="teenAge" label={copy.teen.age} type="number" min="5" max="30" />}
        <Field name="city" label="City" autoComplete="address-level2" />
        {plan && (
          <div className="field field--full">
            <label htmlFor="ma-plan">Payment plan</label>
            {canSplit ? (
              <select id="ma-plan" value={paymentPlan} onChange={(e) => setPaymentPlan(e.target.value)} aria-describedby="ma-plan-hint">
                <option value="full">{`Pay in full · ${formatNaira(plan.total)}`}</option>
                <option value="installments">
                  {`${plan.parts.length === 2 ? 'Two' : plan.parts.length} instalments · ${formatNaira(plan.parts[0].amount)} today`}
                </option>
              </select>
            ) : (
              <select id="ma-plan" value="full" disabled aria-describedby="ma-plan-hint">
                <option value="full">{`Pay in full · ${formatNaira(plan.total)}`}</option>
              </select>
            )}
            <p className="field-hint" id="ma-plan-hint">
              {paymentPlan === 'installments' && canSplit ? schedule(plan.parts) : 'One payment today.'}
              {plan.note ? ` ${plan.note}` : ''}
            </p>
          </div>
        )}
        <Field name="message" label={copy.message} type="textarea" full required placeholder={copy.placeholder} />
        <Consent />
        <div className="form-foot">
          <button className={plan ? 'btn btn--sun' : 'btn'} type="submit" disabled={busy}>
            {busy ? 'Submitting…' : plan ? 'Apply & continue to payment' : copy.submit}
          </button>
          {state.status === 'invalid' && Object.keys(state.errors || {}).length > 0 && (
            <p className="form-alert" role="alert">Please check the highlighted fields.</p>
          )}
          {state.status === 'error' && (
            <p className="form-alert" role="alert">
              {state.message || (
                <>
                  Sorry, something went wrong and your form wasn’t sent. Please try again
                  {contact.whatsapp && (
                    <>, or message us on <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener">WhatsApp</a></>
                  )}
                  {contact.email && <> or <a href={mailto(contact.email)}>email</a></>}.
                </>
              )}
            </p>
          )}
        </div>
        <div className="form-small">
          {plan && <p>You’ll pay securely on the next page, by card or bank transfer.</p>}
          <p>How we use your details: <Link href="/privacy">Privacy Policy</Link>.</p>
        </div>
      </form>
    </FieldErrors>
  )
}
