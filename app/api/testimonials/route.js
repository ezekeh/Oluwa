import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { requireWriteClient } from '@/lib/sanityServer'
import { allowKey, visitorIp } from '@/lib/rateLimit'
import { normalizeWhatsApp } from '@/lib/forms'

export const runtime = 'nodejs'

const TYPES = new Set(['parent', 'teen', 'school', 'partner', 'other'])
const TOPICS = new Set(['mentorship', 'speaking', 'conference', 'books', 'general'])
const DISPLAY_MODES = new Set(['full', 'initial', 'anonymous'])
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/

const WHO_LABELS = {
  parent: 'A parent',
  teen: 'A teen',
  school: 'A school leader',
  partner: 'A partner',
  other: 'A friend of the work',
}

const clean = (v, max, multiline = false) => {
  let s = String(v ?? '').replace(/\r\n?/g, '\n')
  s = multiline ? s.replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ')
  return s.trim().slice(0, max)
}

function buildDisplayName(name, displayAs, type) {
  if (displayAs === 'anonymous') return WHO_LABELS[type] || 'Anonymous'
  if (displayAs === 'initial') {
    const parts = name.split(' ').filter(Boolean)
    const first = parts.shift()
    const last = parts.pop()
    return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first
  }
  return name
}

export async function POST(req) {
  try {
    const formData = await req.formData()

    // Honeypot: quietly accept bot submissions without writing to Sanity.
    if (clean(formData.get('b_hp_field'), 100)) {
      return NextResponse.json({ ok: true })
    }

    const type = clean(formData.get('type'), 20)
    const relatesTo = clean(formData.get('relatesTo'), 20)
    const quote = clean(formData.get('quote'), 500, true)
    const name = clean(formData.get('name'), 80)
    const role = clean(formData.get('role'), 100)
    const email = clean(formData.get('email'), 120).toLowerCase()
    const rawPhone = clean(formData.get('phone'), 40)
    const rawVideo = clean(formData.get('videoUrl'), 500)
    const displayAs = DISPLAY_MODES.has(clean(formData.get('displayAs'), 20))
      ? clean(formData.get('displayAs'), 20)
      : 'full'
    const consentVal = clean(formData.get('consent'), 10).toLowerCase()
    const consent = consentVal === 'yes' || consentVal === 'true' || consentVal === 'on'

    const errors = {}
    if (!TYPES.has(type)) errors.type = 'Please choose the option that fits you best.'
    if (!TOPICS.has(relatesTo)) errors.relatesTo = 'Please choose what your story is about.'
    if (!quote || quote.length < 20) errors.quote = 'Please share at least 20 characters about your experience.'
    if (!name) errors.name = 'Please tell us your name.'
    if (!email || !EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.'
    if (rawVideo && !/^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(rawVideo)) {
      errors.videoUrl = 'Please paste a full link starting with https://'
    }
    if (!consent) errors.consent = 'Please tick the permission box so we can share your story.'

    const photoEntry = formData.get('photo')
    const hasPhotoFile =
      photoEntry &&
      typeof photoEntry === 'object' &&
      typeof photoEntry.arrayBuffer === 'function' &&
      photoEntry.size > 0

    if (hasPhotoFile) {
      if (!ALLOWED_MIME.has(photoEntry.type)) {
        errors.photo = 'Please upload a JPG, PNG, or WebP image.'
      } else if (photoEntry.size > MAX_PHOTO_BYTES) {
        errors.photo = 'Please choose a photo under 5 MB.'
      }
    }

    if (Object.keys(errors).length) {
      return NextResponse.json({ ok: false, errors }, { status: 422 })
    }

    const ip = visitorIp(req)
    const personOk = await allowKey(`testimonial:${ip}|${email}`, 5)
    const ipOk = await allowKey(`testimonial:ip:${ip}`, 20)
    if (!personOk || !ipOk) {
      return NextResponse.json(
        { ok: false, error: 'You have sent several stories in a short time. Please wait a few minutes and try again.' },
        { status: 429 },
      )
    }

    const writer = requireWriteClient()
    const displayName = buildDisplayName(name, displayAs, type)
    const anonymous = displayAs === 'anonymous'

    let photoField
    if (hasPhotoFile && !anonymous) {
      const buffer = Buffer.from(await photoEntry.arrayBuffer())
      const ext = photoEntry.type === 'image/png' ? 'png' : photoEntry.type === 'image/webp' ? 'webp' : 'jpg'
      const safeBase = displayName.replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'testimonial'
      const asset = await writer.assets.upload('image', buffer, {
        filename: `${safeBase}-${Date.now()}.${ext}`,
        contentType: photoEntry.type,
      })
      photoField = {
        _type: 'image',
        asset: { _type: 'reference', _ref: asset._id },
        alt: displayName,
      }
    }

    // 1. Public-safe testimonial document (starts unapproved so it stays hidden until reviewed in Studio).
    const testimonialDoc = {
      _type: 'testimonial',
      name: displayName,
      ...(anonymous || !role ? {} : { role }),
      quote,
      ...(photoField ? { photo: photoField } : {}),
      ...(rawVideo ? { videoUrl: rawVideo } : {}),
      type,
      relatesTo,
      featured: false,
      approved: false,
    }
    const created = await writer.create(testimonialDoc)

    // 2. Private submission record ("submission." prefix is never exposed by Sanity's public API)
    // so contact details remain accessible to Oluwatosin in Studio → Form submissions.
    const whatsapp = normalizeWhatsApp(rawPhone) || (rawPhone || undefined)
    const displayLabels = { full: 'Full name', initial: 'First name + initial', anonymous: 'Anonymous' }
    await writer.create({
      _id: `submission.${randomUUID()}`,
      _type: 'testimonialSubmission',
      name,
      displayName,
      displayAs: displayLabels[displayAs] || 'Full name',
      ...(role ? { role } : {}),
      type,
      relatesTo,
      email,
      ...(whatsapp ? { whatsapp } : {}),
      ...(rawVideo ? { videoUrl: rawVideo } : {}),
      quote,
      consent: true,
      formName: 'Testimonials page',
      page: '/testimonials',
      submittedAt: new Date().toISOString(),
    })

    return NextResponse.json({ ok: true, id: created._id })
  } catch (err) {
    console.error('[api/testimonials]', err?.message || err)
    return NextResponse.json(
      { ok: false, error: 'We could not save your story right now. Please try again in a moment.' },
      { status: 500 },
    )
  }
}
