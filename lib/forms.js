// Every form on the website: what it asks, the checks on each answer, and the thank-you message.
// The same rules run in the visitor's browser (instant error messages) and again on the server
// (so nothing can skip them). The editor builds its "Form submissions" lists from this file too.

export const CONSENT_TEXT = 'I agree to be contacted by email and WhatsApp about this.'

// ── WhatsApp numbers ─────────────────────────────────────────────────────────────
// Nigerian numbers can be typed any common way: 08031234567, 8031234567, 0803 123 4567,
// +2348031234567 or 2348031234567. Other countries: start with + (or 00) and the country code.
// Everything is saved the same way: +2348031234567.
const nigerian = (local) => {
  const n = local.replace(/^0/, '')
  return /^[789]\d{9}$/.test(n) ? '+234' + n : null
}

export function normalizeWhatsApp(raw) {
  let s = String(raw ?? '').trim().replace(/[\s\-().\/]/g, '')
  if (!s) return null
  if (s.startsWith('00')) s = '+' + s.slice(2)
  if (s.startsWith('+')) {
    const digits = s.slice(1)
    if (!/^\d{8,15}$/.test(digits)) return null
    if (digits.startsWith('234')) return nigerian(digits.slice(3))
    if (digits.startsWith('0')) return null
    return '+' + digits
  }
  if (!/^\d+$/.test(s)) return null
  if (s.startsWith('234') && s.length >= 12) return nigerian(s.slice(3))
  return nigerian(s)
}

// +2348031234567 → "+234 803 123 4567" (easier to read)
export function formatWhatsApp(e164) {
  if (!e164) return ''
  const m = String(e164).match(/^\+234(\d{3})(\d{3})(\d{4})$/)
  return m ? `+234 ${m[1]} ${m[2]} ${m[3]}` : String(e164)
}

export const waLink = (e164) => 'https://wa.me/' + String(e164 || '').replace(/\D/g, '')

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/

// ── The forms ────────────────────────────────────────────────────────────────────
// Field types: text, choice (a dropdown), longtext, email, whatsapp, int, date, consent.
const NAME = { name: 'name', label: 'Full name', type: 'text', required: true, max: 100 }
const EMAIL_FIELD = { name: 'email', label: 'Email address', type: 'email', required: true }
const WHATSAPP = { name: 'whatsapp', label: 'WhatsApp number', type: 'whatsapp', required: true }
const CONSENT = { name: 'consent', label: CONSENT_TEXT, type: 'consent', required: true }

export const FORMS = {
  eventRegistration: {
    title: 'Purpose Conference registration',
    listTitle: 'Purpose Conference registrations',
    formName: 'Purpose Conference: register interest',
    fields: [
      NAME, EMAIL_FIELD, WHATSAPP,
      { name: 'registeringAs', label: 'Registering as', type: 'choice', required: true, max: 80 },
      { name: 'people', label: 'How many people', type: 'int', required: true, min: 1, max: 1000 },
      CONSENT,
    ],
    thanks: {
      title: 'Thank you!',
      text: 'We’ll notify you on WhatsApp and email as soon as registration opens.',
    },
  },
  mentorshipRequest: {
    title: 'Mentorship request',
    listTitle: 'Mentorship requests',
    formName: 'Coaching application',
    fields: [
      { name: 'programme', label: 'Interested in', type: 'choice', required: true, max: 80 },
      NAME, EMAIL_FIELD, WHATSAPP,
      { name: 'teenName', label: 'Teenager’s first name', type: 'text', max: 60 },
      { name: 'teenAge', label: 'Teenager’s age', type: 'int', min: 5, max: 30 },
      { name: 'city', label: 'City', type: 'text', max: 80 },
      { name: 'message', label: 'What they’d like help with', type: 'longtext', required: true, max: 2000 },
      CONSENT,
    ],
    thanks: {
      title: 'Thank you, your application is in!',
      text: 'We’ll get back to you on WhatsApp or email to arrange a first conversation.',
    },
  },
  speakingInvitation: {
    title: 'Speaking invitation',
    listTitle: 'Speaking invitations',
    formName: 'Speaking invitation',
    fields: [
      NAME,
      { name: 'organisation', label: 'Organisation', type: 'text', required: true, max: 120 },
      EMAIL_FIELD, WHATSAPP,
      { name: 'eventName', label: 'Event name', type: 'text', required: true, max: 120 },
      { name: 'eventDate', label: 'Event date', type: 'date' },
      { name: 'place', label: 'City / venue', type: 'text', max: 120 },
      { name: 'audience', label: 'Audience', type: 'choice', max: 80 },
      { name: 'message', label: 'Topic or message', type: 'longtext', max: 2000 },
      CONSENT,
    ],
    thanks: {
      title: 'Thank you for the invitation!',
      text: 'We’ll get back to you on WhatsApp or email about availability.',
    },
  },
  contactMessage: {
    title: 'Contact message',
    listTitle: 'Contact messages',
    formName: 'Contact form',
    fields: [
      NAME, EMAIL_FIELD, WHATSAPP,
      { name: 'subject', label: 'What it’s about', type: 'choice', max: 80 },
      { name: 'message', label: 'Message', type: 'longtext', required: true, max: 2000 },
      CONSENT,
    ],
    thanks: {
      title: 'Thank you for your message!',
      text: 'We’ll reply on WhatsApp or email soon.',
    },
  },
  bookOrderRequest: {
    title: 'Book order request',
    listTitle: 'Book order requests (WhatsApp)',
    formName: 'Book order request',
    fields: [
      { name: 'book', label: 'Book', type: 'choice', required: true, max: 120 },
      { name: 'copies', label: 'Copies', type: 'int', required: true, min: 1, max: 1000 },
      NAME, EMAIL_FIELD, WHATSAPP,
      { name: 'city', label: 'Delivery city', type: 'text', max: 80 },
      { name: 'note', label: 'Anything else', type: 'longtext', max: 1000 },
      CONSENT,
    ],
    thanks: {
      title: 'Thank you, your order is saved!',
      text: 'Now send it on WhatsApp, so the price, payment and delivery can be confirmed with you.',
    },
  },
  newsletterSignup: {
    title: 'Newsletter sign-up',
    listTitle: 'Newsletter sign-ups',
    formName: 'Newsletter',
    fields: [NAME, EMAIL_FIELD, WHATSAPP, CONSENT],
    thanks: {
      title: 'You’re on the list!',
      text: 'Look out for the monthly letter in your inbox.',
    },
  },
  testimonialSubmission: {
    title: 'Testimonial submission',
    listTitle: 'Testimonial submissions',
    formName: 'Testimonials page',
    fields: [
      NAME,
      { name: 'displayName', label: 'Show as', type: 'text', max: 80 },
      { name: 'displayAs', label: 'Name preference', type: 'text', max: 40 },
      { name: 'role', label: 'Who they are', type: 'text', max: 100 },
      { name: 'type', label: 'Category', type: 'text', max: 40 },
      { name: 'relatesTo', label: 'About', type: 'text', max: 40 },
      EMAIL_FIELD,
      { name: 'whatsapp', label: 'WhatsApp number', type: 'whatsapp', required: false },
      { name: 'videoUrl', label: 'Video link', type: 'text', max: 500 },
      { name: 'quote', label: 'Testimonial', type: 'longtext', required: true, max: 500 },
      CONSENT,
    ],
    thanks: {
      title: 'Thank you!',
      text: 'Your story has been received.',
    },
  },
}

export const FORM_TYPES = Object.keys(FORMS)

// ── Checking the answers ─────────────────────────────────────────────────────────
const MESSAGES = {
  name: 'Please enter your full name.',
  email: 'Please enter a valid email address.',
  whatsapp: 'Please enter a valid WhatsApp number. Outside Nigeria? Start with + and your country code.',
  consent: 'Please tick this box so we can contact you.',
}

function check(field, raw) {
  const value = typeof raw === 'string' ? raw.trim() : raw
  const empty = value === undefined || value === null || value === ''
  const fail = (msg) => ({ error: msg })

  if (field.type === 'consent') {
    const yes = value === true || value === 'yes' || value === 'on' || value === 'true'
    return field.required && !yes ? fail(MESSAGES.consent) : { value: yes }
  }
  if (empty) {
    if (!field.required) return { value: undefined }
    return fail(MESSAGES[field.name] || (field.type === 'choice' ? 'Please choose an option.' : 'Please fill this in.'))
  }
  switch (field.type) {
    case 'email': {
      const v = String(value).toLowerCase()
      return v.length <= 254 && EMAIL.test(v) ? { value: v } : fail(MESSAGES.email)
    }
    case 'whatsapp': {
      const v = normalizeWhatsApp(value)
      return v ? { value: v } : fail(MESSAGES.whatsapp)
    }
    case 'int': {
      const n = Number(value)
      const ok = Number.isInteger(n) && n >= (field.min ?? -Infinity) && n <= (field.max ?? Infinity)
      if (ok) return { value: n }
      return fail(field.max >= 1000 ? `Please enter a number of at least ${field.min}.` : `Please enter a number from ${field.min} to ${field.max}.`)
    }
    case 'date':
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? { value } : fail('Please choose a valid date.')
    default: {
      const v = String(value).replace(/\r\n/g, '\n')
      if (field.max && v.length > field.max) return fail(`Please keep this under ${field.max} characters.`)
      return { value: v }
    }
  }
}

// Checks every answer. Returns the cleaned values, and an error message per field that needs fixing.
export function validate(kind, data) {
  const form = FORMS[kind]
  const values = {}
  const errors = {}
  if (!form) return { values, errors: { _form: 'Unknown form.' } }
  for (const field of form.fields) {
    const { value, error } = check(field, data?.[field.name])
    if (error) errors[field.name] = error
    else if (value !== undefined) values[field.name] = value
  }
  return { values, errors }
}

// "Book: The Focus Tracker", "Copies: 2"... for the WhatsApp order message.
export function summaryLines(kind, values) {
  return (FORMS[kind]?.fields || [])
    .filter((f) => f.type !== 'consent' && values[f.name] !== undefined && values[f.name] !== '')
    .map((f) => `${f.label}: ${f.type === 'whatsapp' ? formatWhatsApp(values[f.name]) : values[f.name]}`)
}
