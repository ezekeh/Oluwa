'use client'
// The building blocks of every form on the site.
//   <FormShell kind="contactMessage" submitLabel="Send message"> …fields… </FormShell>
// FormShell checks the answers in the browser (instant messages under each field), sends them
// to the server (lib/submitForm.js), shows "Submitting…" meanwhile, then swaps the form for a
// thank-you message. The fields below read their error messages from FormShell.
import { createContext, useContext, useEffect, useId, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FORMS, CONSENT_TEXT, validate, summaryLines } from '@/lib/forms'
import { submitForm } from '@/lib/submitForm'
import { whatsappLink, mailto } from '@/lib/links'
import { numberOnly } from '@/lib/numberInput'
import { WhatsApp } from './Icons'

const Errors = createContext({})
// For forms that send their answers their own way (the coaching application) but still want
// the messages under each field: <FieldErrors value={errors}> … </FieldErrors>
export const FieldErrors = Errors.Provider

export function FormShell({
  kind,
  formName,
  submitLabel = 'Send',
  submitClass = 'btn',
  className = 'form',
  note,
  thanks,
  contact = {},
  whatsappOrder, // book orders: { number, intro } → "Send order on WhatsApp" after saving
  children,
}) {
  const pathname = usePathname()
  const formRef = useRef(null)
  const thanksRef = useRef(null)
  const [state, setState] = useState({ status: 'idle', errors: {} })
  const [pending, startTransition] = useTransition()

  // Move the cursor to the first field that needs fixing, or to the thank-you message.
  // It's scrolled to the middle of the screen first, so its label isn't hidden under the menu bar.
  useEffect(() => {
    const target =
      state.status === 'invalid' ? formRef.current?.querySelector('[aria-invalid="true"]')
      : state.status === 'done' ? thanksRef.current
      : null
    if (!target) return
    ;(target.closest('.field, .check') || target).scrollIntoView({ block: 'center' })
    target.focus({ preventScroll: true })
  }, [state])

  const onSubmit = (e) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const { errors } = validate(kind, Object.fromEntries(data))
    if (Object.keys(errors).length) return setState({ status: 'invalid', errors })
    data.set('page', pathname || '/')
    startTransition(async () => {
      try {
        const res = await submitForm(data)
        if (res?.ok) setState({ status: 'done', values: res.values || {} })
        else if (res?.errors) setState({ status: 'invalid', errors: res.errors })
        else setState({ status: 'error', errors: {}, message: res?.message })
      } catch {
        setState({ status: 'error', errors: {} })
      }
    })
  }

  // Clear a field's message as soon as the visitor starts fixing it.
  const onInput = (e) => {
    const name = e.target.name
    if (name && state.errors?.[name]) {
      const { [name]: _, ...rest } = state.errors
      setState((s) => ({ ...s, errors: rest }))
    }
  }

  if (state.status === 'done') {
    const t = { ...FORMS[kind]?.thanks, ...thanks }
    const order =
      whatsappOrder?.number &&
      whatsappLink(whatsappOrder.number, [whatsappOrder.intro, '', ...summaryLines(kind, state.values)].join('\n'))
    return (
      <ThanksCard ref={thanksRef} title={t.title} text={t.text}>
        {order && (
          <a className="btn btn--whatsapp" href={order} target="_blank" rel="noopener">
            <WhatsApp /> Send order on WhatsApp
          </a>
        )}
      </ThanksCard>
    )
  }

  return (
    <Errors.Provider value={state.errors || {}}>
      <form ref={formRef} className={className} noValidate onSubmit={onSubmit} onInput={onInput} onChange={onInput} aria-busy={pending}>
        <input type="hidden" name="form" value={kind} />
        {formName && <input type="hidden" name="formName" value={formName} />}
        <Honeypot />
        {children}
        <div className="form-foot">
          <button className={submitClass} type="submit" disabled={pending}>
            {pending ? 'Submitting…' : submitLabel}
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
                  {(contact.email || contact.emailParts) && (
                    <>
                      {' '}or{' '}
                      <a href={mailto(contact.email || (Array.isArray(contact.emailParts) ? contact.emailParts.join('@') : ''))}>
                        email
                      </a>
                    </>
                  )}.
                </>
              )}
            </p>
          )}
        </div>
        <div className="form-small">
          {note && <p>{note}</p>}
          <p>How we use your details: <Link href="/privacy">Privacy Policy</Link>.</p>
        </div>
      </form>
    </Errors.Provider>
  )
}

/** The tick and message shown in place of a form once it has been sent. */
export function ThanksCard({ ref, title, text, children }) {
  return (
    <div className="form-thanks" role="status" tabIndex={-1} ref={ref}>
      <span className="form-thanks-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  )
}

// Hidden from people (and screen readers); bots fill it in and get ignored.
export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}

/** One question: a label, the box to fill in, and a message under it if it needs fixing. */
export function Field({
  name,
  label,
  type = 'text',
  full,
  options,
  hint,
  hideLabel,
  placeholder,
  autoComplete,
  inputMode,
  min,
  max,
  defaultValue,
  required,
  onChange,
}) {
  const id = useId()
  const error = useContext(Errors)[name]
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    name,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    'aria-required': required || undefined,
    placeholder,
    autoComplete,
    defaultValue,
    onChange,
  }

  let control
  if (options) {
    control = (
      <select {...common}>
        {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
      </select>
    )
  } else if (type === 'textarea') {
    control = <textarea {...common} />
  } else if (type === 'number') {
    // Counts and ages: a plain box with the number keypad that only takes digits.
    // (A browser "number" box lets letters or "e", "+", "-" through, depending on the browser.)
    control = (
      <input {...common} {...numberOnly('digits')} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={max ? String(max).length : 6} />
    )
  } else if (type === 'tel') {
    // Phone / WhatsApp numbers: digits, spaces and a leading + only.
    control = <input {...common} {...numberOnly('phone')} type="tel" inputMode={inputMode || 'tel'} maxLength={20} />
  } else {
    control = <input {...common} type={type} inputMode={inputMode} min={min} max={max} />
  }

  return (
    <div className={`field${full ? ' field--full' : ''}${error ? ' has-error' : ''}`}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>{label}</label>
      {control}
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

/** Full name, email and WhatsApp: asked on every form. */
export function ContactFields({ hideLabels, nameLabel = 'Full name', compact }) {
  return (
    <>
      <Field name="name" label={nameLabel} autoComplete="name" required hideLabel={hideLabels} placeholder={hideLabels ? 'Full name' : undefined} />
      <Field name="email" label="Email address" type="email" inputMode="email" autoComplete="email" required hideLabel={hideLabels} placeholder={hideLabels ? 'Email address' : undefined} />
      <Field
        name="whatsapp"
        label="WhatsApp number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        full={compact}
        hideLabel={hideLabels}
        placeholder={hideLabels ? 'WhatsApp number, e.g. 0803 123 4567' : 'e.g. 0803 123 4567'}
        hint={hideLabels ? undefined : 'Outside Nigeria? Start with + and your country code.'}
      />
    </>
  )
}

/** The "I agree to be contacted" tick box: required on every form. */
export function Consent() {
  const id = useId()
  const error = useContext(Errors).consent
  return (
    <div className={`field field--full field--check${error ? ' has-error' : ''}`}>
      <label className="check" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          name="consent"
          value="yes"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-required="true"
        />
        <span>{CONSENT_TEXT}</span>
      </label>
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}
