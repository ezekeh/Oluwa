'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { mailto, whatsappLink } from '@/lib/links'
import { ArrowRight } from './Icons'

const MAX_PHOTO_MB = 15
const PHOTO_MAX_SIDE = 1000
const DRAFT_KEY = 'ods-testimonial-draft-v1'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/
const URL_RE = /^https?:\/\/[^\s/.]+\.[^\s]+$/i

const WHO = {
  parent: { label: 'A parent', option: 'A parent or guardian', role: 'e.g. Mum of a 15-year-old in the mentorship' },
  teen: { label: 'A teen', option: 'A teen or student', role: 'e.g. SS2 student, Abuja' },
  school: { label: 'A school leader', option: 'A school leader or teacher', role: 'e.g. Principal, Grace Heritage School' },
  partner: { label: 'A partner', option: 'A partner or event organiser', role: 'e.g. Youth pastor, Lagos' },
  other: { label: 'A friend of the work', option: 'Something else', role: 'e.g. How you came across her work' },
}

const TOPICS = [
  ['mentorship', 'The 365-day mentorship'],
  ['speaking', 'A talk or school visit'],
  ['conference', 'Purpose Conference'],
  ['books', 'One of the books'],
  ['general', 'Her work in general'],
]

const PROMPTS = [
  ['Before & after', 'Before, ... Now, ...'],
  ['A moment that stayed', 'The moment that stayed with me was when'],
  ['What changed at home', 'What changed at home is'],
  ['What surprised me', 'What surprised me most was'],
  ["Who I'd recommend it to", 'I would recommend this to anyone who'],
]

const INITIAL_FORM = {
  type: '',
  relatesTo: '',
  quote: '',
  videoUrl: '',
  name: '',
  role: '',
  email: '',
  phone: '',
  displayAs: 'full',
  consent: false,
  b_hp_field: '',
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
      const w = Math.max(1, Math.round(img.naturalWidth * scale))
      const h = Math.max(1, Math.round(img.naturalHeight * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(url)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Could not encode image'))
          const base = (file.name || 'photo').replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 40) || 'photo'
          resolve({ blob, dataUrl, name: `${base}.jpg` })
        },
        'image/jpeg',
        0.85,
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read image'))
    }
    img.src = url
  })
}

function computeDisplayName(form) {
  const name = form.name.trim().replace(/\s+/g, ' ')
  if (form.displayAs === 'anonymous') return WHO[form.type]?.label || 'Anonymous'
  if (!name) return ''
  if (form.displayAs === 'initial') {
    const parts = name.split(' ')
    const first = parts.shift()
    const last = parts.pop()
    return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first
  }
  return name
}

export default function TestimonialForm({ contact = {} }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [photo, setPhoto] = useState(null) // { blob, dataUrl, name }
  const [busy, setBusy] = useState(false)
  const [alert, setAlert] = useState(null)
  const [sentName, setSentName] = useState(null)

  const cardRef = useRef(null)
  const quoteRef = useRef(null)
  const fileRef = useRef(null)
  const stepHeadingRef = useRef(null)
  const successRef = useRef(null)
  const hydratedRef = useRef(false)

  // Restore saved draft & apply ?type= / ?about= share-link query params once on mount.
  useEffect(() => {
    const next = { ...INITIAL_FORM }
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
      if (saved && typeof saved === 'object') {
        for (const k of ['type', 'relatesTo', 'quote', 'videoUrl', 'name', 'role', 'email', 'phone', 'displayAs']) {
          if (typeof saved[k] === 'string' && saved[k]) next[k] = saved[k]
        }
      }
    } catch {
      /* ignore storage errors */
    }
    const params = new URLSearchParams(window.location.search)
    const pType = (params.get('type') || '').toLowerCase()
    const pAbout = (params.get('about') || '').toLowerCase()
    if (WHO[pType]) next.type = pType
    if (TOPICS.some(([v]) => v === pAbout)) next.relatesTo = pAbout
    setForm(next)
    hydratedRef.current = true
  }, [])

  // Persist draft in localStorage.
  useEffect(() => {
    if (!hydratedRef.current || sentName !== null) return
    const timer = setTimeout(() => {
      try {
        const { type, relatesTo, quote, videoUrl, name, role, email, phone, displayAs } = form
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ type, relatesTo, quote, videoUrl, name, role, email, phone, displayAs }))
      } catch {
        /* ignore */
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [form, sentName])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev))
  }

  function validateStep(index, current = form) {
    const next = {}
    if (index === 0) {
      if (!current.type) next.type = 'Please choose the option that fits you best.'
      if (!current.relatesTo) next.relatesTo = 'Please choose what your story is about.'
    } else if (index === 1) {
      const q = current.quote.trim()
      if (!q) next.quote = 'Please share a few words about your experience.'
      else if (q.length < 20) next.quote = `A little more, please: at least 20 characters (you have ${q.length}).`
      const v = current.videoUrl.trim()
      if (v && !URL_RE.test(v)) next.videoUrl = 'Please paste the full link, starting with https://'
    } else if (index === 2) {
      if (!current.name.trim()) next.name = 'Please tell us your name.'
      const em = current.email.trim()
      if (!em) next.email = 'Please add your email.'
      else if (!EMAIL_RE.test(em)) next.email = 'That email doesn’t look quite right.'
      if (!current.consent) next.consent = 'Please tick this box so we can share your story.'
    }
    return next
  }

  function goToStep(nextStep) {
    setStep(nextStep)
    setAlert(null)
    requestAnimationFrame(() => {
      if (cardRef.current && cardRef.current.getBoundingClientRect().top < 80) {
        cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      stepHeadingRef.current?.focus({ preventScroll: true })
    })
  }

  function handleNext() {
    let working = form
    if (step === 1) {
      const v = form.videoUrl.trim()
      if (v && !/^https?:\/\//i.test(v) && /\.\w/.test(v)) {
        working = { ...form, videoUrl: `https://${v}` }
        setForm(working)
      }
    }
    const stepErrors = validateStep(step, working)
    if (Object.keys(stepErrors).length) {
      setErrors((prev) => ({ ...prev, ...stepErrors }))
      return
    }
    goToStep(step + 1)
  }

  function appendPrompt(text) {
    const cur = form.quote.trimEnd()
    const joined = cur ? `${cur}${/[.!?]$/.test(cur) ? ' ' : '. '}${text}` : text
    const trimmed = joined.slice(0, 500)
    update('quote', trimmed)
    requestAnimationFrame(() => {
      if (quoteRef.current) {
        quoteRef.current.focus()
        quoteRef.current.setSelectionRange(trimmed.length, trimmed.length)
      }
    })
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    setErrors((prev) => ({ ...prev, photo: '' }))
    if (!file) {
      setPhoto(null)
      return
    }
    if (!/^image\//.test(file.type)) {
      setErrors((prev) => ({ ...prev, photo: 'Please choose an image file (JPG, PNG, or WebP).' }))
      e.target.value = ''
      return
    }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: `That photo is a bit large. Please pick one under ${MAX_PHOTO_MB} MB.` }))
      e.target.value = ''
      return
    }
    try {
      const resized = await resizeImage(file)
      setPhoto(resized)
    } catch {
      setErrors((prev) => ({ ...prev, photo: 'We couldn’t read that image. Please try a JPG or PNG.' }))
      e.target.value = ''
    }
  }

  function removePhoto() {
    setPhoto(null)
    setErrors((prev) => ({ ...prev, photo: '' }))
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (step < 2) {
      handleNext()
      return
    }

    for (let i = 0; i < 3; i += 1) {
      const stepErrors = validateStep(i)
      if (Object.keys(stepErrors).length) {
        setErrors((prev) => ({ ...prev, ...stepErrors }))
        if (i !== step) goToStep(i)
        return
      }
    }

    setBusy(true)
    setAlert(null)
    try {
      const fd = new FormData()
      fd.append('type', form.type)
      fd.append('relatesTo', form.relatesTo)
      fd.append('quote', form.quote.trim())
      fd.append('videoUrl', form.videoUrl.trim())
      fd.append('name', form.name.trim())
      fd.append('role', form.role.trim())
      fd.append('email', form.email.trim())
      fd.append('phone', form.phone.trim())
      fd.append('displayAs', form.displayAs)
      fd.append('consent', form.consent ? 'Yes' : 'No')
      fd.append('b_hp_field', form.b_hp_field)
      if (photo && form.displayAs !== 'anonymous') {
        fd.append('photo', photo.blob, photo.name)
      }

      const res = await fetch('/api/testimonials', { method: 'POST', body: fd })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors((prev) => ({ ...prev, ...json.errors }))
        setAlert(json.error || 'Sorry, your story didn’t go through. Please try again in a moment.')
        return
      }

      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        /* ignore */
      }
      const first = form.displayAs === 'anonymous' ? '' : form.name.trim().split(/\s+/)[0]
      setSentName(first)
      requestAnimationFrame(() => {
        if (cardRef.current && cardRef.current.getBoundingClientRect().top < 80) {
          cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        successRef.current?.focus({ preventScroll: true })
      })
    } catch {
      setAlert('Could not reach the server. Please check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  function resetAll() {
    setForm(INITIAL_FORM)
    setErrors({})
    setPhoto(null)
    if (fileRef.current) fileRef.current.value = ''
    setAlert(null)
    setSentName(null)
    goToStep(0)
  }

  const displayName = computeDisplayName(form)
  const anonymous = form.displayAs === 'anonymous'
  const cleanPreviewQuote = form.quote.trim().replace(/^[“"]+|[”"]+$/g, '')
  const fallbackStory = `Hello, here is my testimonial:\n\n"${form.quote.trim()}"\n\n${form.name.trim()}${form.role.trim() ? `, ${form.role.trim()}` : ''}`

  return (
    <div className="tf-card" ref={cardRef}>
      {sentName !== null ? (
        <div className="tf-success" ref={successRef} tabIndex={-1}>
          <div className="tf-success-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
          <h2>
            Thank you{sentName ? `, ${sentName}` : ''}. <em className="serif">Truly.</em>
          </h2>
          <p>
            Your story has been saved for review. Words like yours are what help the next family, student or school say yes.
          </p>
          <div className="tf-success-actions">
            <button type="button" className="tf-btn tf-btn--primary" onClick={resetAll}>
              Share another story
            </button>
            <Link className="tf-btn tf-btn--ghost" href="/impact">
              Explore our impact
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <p className="sr-only" aria-hidden="true">
            <label>
              Leave this empty
              <input
                name="b_hp_field"
                value={form.b_hp_field}
                onChange={(e) => update('b_hp_field', e.target.value)}
                tabIndex={-1}
                autoComplete="new-password"
              />
            </label>
          </p>

          <ol className="tf-progress" aria-label="Progress">
            {['Who you are', 'Your story', 'About you'].map((label, i) => (
              <li
                key={label}
                className={i === step ? 'is-active' : i < step ? 'is-done' : undefined}
                aria-current={i === step ? 'step' : undefined}
              >
                <span className="tf-dot">{i + 1}</span>
                <span className="tf-step-label">{label}</span>
              </li>
            ))}
          </ol>
          <div className="tf-bar" aria-hidden="true">
            <span style={{ width: `${((step + 1) / 3) * 100}%` }} />
          </div>

          {step === 0 && (
            <section className="tf-step" aria-labelledby="s1-title">
              <h2 className="tf-step-title" id="s1-title" ref={stepHeadingRef} tabIndex={-1}>
                <span className="tf-step-num">01</span>First, who are you?
              </h2>
              <p className="tf-step-hint">Pick the one that fits best.</p>

              <fieldset className={`tf-choices${errors.type ? ' has-error' : ''}`}>
                <legend className="sr-only">I am</legend>
                {Object.entries(WHO).map(([value, info]) => (
                  <label className="tf-chip" key={value}>
                    <input
                      type="radio"
                      name="type"
                      value={value}
                      checked={form.type === value}
                      onChange={() => update('type', value)}
                    />
                    <span>{info.option}</span>
                  </label>
                ))}
                {errors.type && <p className="tf-error" role="alert">{errors.type}</p>}
              </fieldset>

              <h3 className="tf-sub">What is your story about?</h3>
              <fieldset className={`tf-choices${errors.relatesTo ? ' has-error' : ''}`}>
                <legend className="sr-only">My story is about</legend>
                {TOPICS.map(([value, label]) => (
                  <label className="tf-chip" key={value}>
                    <input
                      type="radio"
                      name="relatesTo"
                      value={value}
                      checked={form.relatesTo === value}
                      onChange={() => update('relatesTo', value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
                {errors.relatesTo && <p className="tf-error" role="alert">{errors.relatesTo}</p>}
              </fieldset>
            </section>
          )}

          {step === 1 && (
            <section className="tf-step" aria-labelledby="s2-title">
              <h2 className="tf-step-title" id="s2-title" ref={stepHeadingRef} tabIndex={-1}>
                <span className="tf-step-num">02</span>Tell us what changed
              </h2>
              <p className="tf-step-hint">A few honest sentences are perfect. Not sure how to start? Tap a prompt.</p>

              <div className="tf-prompts" role="group" aria-label="Writing prompts">
                {PROMPTS.map(([label, text]) => (
                  <button type="button" className="tf-prompt" key={label} onClick={() => appendPrompt(text)}>
                    {label}
                  </button>
                ))}
              </div>

              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-quote">
                  <span>Your testimonial <span className="tf-req" aria-hidden="true">*</span></span>
                </label>
                <textarea
                  ref={quoteRef}
                  id="tf-quote"
                  className="tf-input"
                  rows={7}
                  maxLength={500}
                  value={form.quote}
                  onChange={(e) => update('quote', e.target.value)}
                  aria-invalid={Boolean(errors.quote) || undefined}
                  aria-describedby="tf-quote-count"
                  placeholder="In your own words: what was it like, and what is different now?"
                />
                <div className="tf-foot">
                  {errors.quote ? <p className="tf-error" role="alert">{errors.quote}</p> : <span />}
                  <span className={`tf-count${form.quote.length > 450 ? ' is-near' : ''}`} id="tf-quote-count">
                    {form.quote.length} / 500
                  </span>
                </div>
              </div>

              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-video">
                  <span>Got a short video too?</span>
                  <span className="tf-opt">Optional</span>
                </label>
                <input
                  id="tf-video"
                  type="url"
                  inputMode="url"
                  className="tf-input"
                  value={form.videoUrl}
                  onChange={(e) => update('videoUrl', e.target.value)}
                  onBlur={() => {
                    const v = form.videoUrl.trim()
                    if (v && !/^https?:\/\//i.test(v) && /\.\w/.test(v)) update('videoUrl', `https://${v}`)
                  }}
                  aria-invalid={Boolean(errors.videoUrl) || undefined}
                  placeholder="Link to Instagram, YouTube, TikTok or Google Drive"
                />
                {errors.videoUrl && <p className="tf-error" role="alert">{errors.videoUrl}</p>}
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="tf-step" aria-labelledby="s3-title">
              <h2 className="tf-step-title" id="s3-title" ref={stepHeadingRef} tabIndex={-1}>
                <span className="tf-step-num">03</span>A little about you
              </h2>
              <p className="tf-step-hint">So we know who to thank, and how you’d like to be credited.</p>

              <div className="tf-row">
                <div className="tf-field">
                  <label className="tf-label" htmlFor="tf-name">
                    <span>Your name <span className="tf-req" aria-hidden="true">*</span></span>
                  </label>
                  <input
                    id="tf-name"
                    className="tf-input"
                    autoComplete="name"
                    maxLength={80}
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    aria-invalid={Boolean(errors.name) || undefined}
                  />
                  {errors.name && <p className="tf-error" role="alert">{errors.name}</p>}
                </div>

                <div className="tf-field">
                  <label className="tf-label" htmlFor="tf-role">
                    <span>Who you are</span>
                    <span className="tf-opt">Optional</span>
                  </label>
                  <input
                    id="tf-role"
                    className="tf-input"
                    maxLength={100}
                    value={form.role}
                    onChange={(e) => update('role', e.target.value)}
                    placeholder={WHO[form.type]?.role || 'e.g. Parent, student, teacher'}
                  />
                </div>
              </div>

              <div className="tf-row">
                <div className="tf-field">
                  <label className="tf-label" htmlFor="tf-email">
                    <span>Email <span className="tf-req" aria-hidden="true">*</span></span>
                  </label>
                  <input
                    id="tf-email"
                    type="email"
                    className="tf-input"
                    autoComplete="email"
                    maxLength={120}
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    aria-invalid={Boolean(errors.email) || undefined}
                    aria-describedby="tf-email-help"
                  />
                  {errors.email && <p className="tf-error" role="alert">{errors.email}</p>}
                </div>

                <div className="tf-field">
                  <label className="tf-label" htmlFor="tf-phone">
                    <span>WhatsApp</span>
                    <span className="tf-opt">Optional</span>
                  </label>
                  <input
                    id="tf-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className="tf-input"
                    maxLength={40}
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="+234"
                  />
                </div>
              </div>
              <p className="tf-help" id="tf-email-help">
                Your email and WhatsApp number are kept private and never shown publicly.
              </p>

              <h3 className="tf-sub">How should your name appear?</h3>
              <fieldset className="tf-choices tf-choices--compact">
                <legend className="sr-only">Show my name as</legend>
                {[
                  ['full', 'Full name'],
                  ['initial', 'First name + initial'],
                  ['anonymous', 'Keep me anonymous'],
                ].map(([value, label]) => (
                  <label className="tf-chip" key={value}>
                    <input
                      type="radio"
                      name="displayAs"
                      value={value}
                      checked={form.displayAs === value}
                      onChange={() => update('displayAs', value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>

              <div className="tf-field">
                <span className="tf-label">
                  <span>A photo of you</span>
                  <span className="tf-opt">Optional</span>
                </span>
                <div className="tf-photo">
                  <span
                    className={`tf-photo-thumb${photo && !anonymous ? ' has-img' : ''}`}
                    style={photo && !anonymous ? { backgroundImage: `url("${photo.dataUrl}")` } : undefined}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                    </svg>
                  </span>
                  <div className="tf-photo-body">
                    <input
                      ref={fileRef}
                      id="tf-photo"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handlePhotoChange}
                    />
                    <div className="tf-photo-btns">
                      <label className="tf-btn tf-btn--ghost tf-btn--small" htmlFor="tf-photo">
                        {photo ? 'Change photo' : 'Choose a photo'}
                      </label>
                      {photo && (
                        <button type="button" className="tf-link-btn" onClick={removePhoto}>
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="tf-help">
                      {anonymous
                        ? 'Photos are hidden when you choose to stay anonymous.'
                        : photo
                          ? 'Photo added — it will appear alongside your story once approved.'
                          : 'A clear, friendly face photo works best.'}
                    </p>
                  </div>
                </div>
                {errors.photo && <p className="tf-error" role="alert">{errors.photo}</p>}
              </div>

              <figure className="tf-preview" aria-live="polite">
                <p className="tf-preview-tag">Live preview</p>
                <blockquote className={cleanPreviewQuote ? undefined : 'is-empty'}>
                  {cleanPreviewQuote ? `“${cleanPreviewQuote}”` : 'Your words will appear here.'}
                </blockquote>
                <figcaption>
                  <span
                    className="tf-pv-avatar"
                    style={photo && !anonymous ? { backgroundImage: `url("${photo.dataUrl}")` } : undefined}
                  >
                    {photo && !anonymous ? '' : (displayName || '?').charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span className="tf-pv-name">{displayName || 'Your name'}</span>
                    {!anonymous && form.role.trim() && <span className="tf-pv-role">{form.role.trim()}</span>}
                  </span>
                </figcaption>
              </figure>

              <div className="tf-field">
                <label className="tf-consent">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => update('consent', e.target.checked)}
                    aria-invalid={Boolean(errors.consent) || undefined}
                  />
                  <span>
                    I’m happy for my words{photo && !anonymous ? ' and photo' : ''} to be shared on the website and social media, credited the way I chose above.
                  </span>
                </label>
                {errors.consent && <p className="tf-error" role="alert">{errors.consent}</p>}
              </div>
            </section>
          )}

          <div className="tf-actions">
            {step > 0 && (
              <button type="button" className="tf-btn tf-btn--ghost" onClick={() => goToStep(step - 1)} disabled={busy}>
                Back
              </button>
            )}
            {step < 2 ? (
              <button type="button" className="tf-btn tf-btn--primary" onClick={handleNext}>
                Continue <ArrowRight />
              </button>
            ) : (
              <button type="submit" className="tf-btn tf-btn--primary" disabled={busy} aria-busy={busy}>
                {busy ? (
                  <>
                    <span className="tf-spinner" aria-hidden="true" /> Sending…
                  </>
                ) : (
                  'Send my story'
                )}
              </button>
            )}
          </div>

          {alert && (
            <div className="tf-alert" role="alert">
              {alert}
              {(contact.whatsapp || contact.email) && (
                <>
                  {' '}You can also send it directly via{' '}
                  {contact.whatsapp && (
                    <a href={whatsappLink(contact.whatsapp, fallbackStory)} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  )}
                  {contact.whatsapp && contact.email ? ' or ' : ''}
                  {contact.email && (
                    <a href={mailto(contact.email, 'My testimonial', fallbackStory)}>
                      email
                    </a>
                  )}
                  .
                </>
              )}
            </div>
          )}
        </form>
      )}
    </div>
  )
}
