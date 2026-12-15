'use server'
// Runs on the server when someone sends a form (a Next.js "Server Action").
// 1. Ignores bots that fill in the hidden "website" field (the honeypot).
// 2. Checks every answer again: the browser's checks can't be trusted on their own.
// 3. Limits how many forms one person (and one internet address) can send per 10 minutes.
// 4. Saves the submission in Sanity, where it appears under "Form submissions".
//
// The Sanity token (SANITY_WRITE_TOKEN) is only ever read here, on the server.
import { headers } from 'next/headers'
import { randomUUID } from 'node:crypto'
import { createClient } from 'next-sanity'
import { projectId, dataset, apiVersion, isConfigured } from '@/sanity/env'
import { FORMS, validate } from './forms'

// Two limits, both per 10 minutes:
//  • per person (internet address + email): 5, so one person can't flood the lists;
//  • per internet address: 30, because many people can share one address (a school's or a
//    conference venue's Wi-Fi, or a mobile network), and they must still be able to register.
const TEN_MINUTES = 10 * 60 * 1000
const LIMIT = Number(process.env.FORM_RATE_LIMIT) || 5
const LIMIT_PER_ADDRESS = Number(process.env.FORM_RATE_LIMIT_PER_ADDRESS) || 30
const recent = new Map() // person or address → times of their recent submissions (kept in memory)

function overLimit(address, email) {
  const now = Date.now()
  const personKey = `${address}|${email}`
  const recentTimes = (key) => (recent.get(key) || []).filter((t) => now - t < TEN_MINUTES)
  const person = recentTimes(personKey)
  const shared = recentTimes(address)
  const blocked = person.length >= LIMIT || shared.length >= LIMIT_PER_ADDRESS
  if (!blocked) {
    person.push(now)
    shared.push(now)
  }
  recent.set(personKey, person)
  recent.set(address, shared)
  if (recent.size > 5000) for (const [k, v] of recent) if (!v.some((t) => now - t < TEN_MINUTES)) recent.delete(k)
  return blocked
}

const token = process.env.SANITY_WRITE_TOKEN
const writer =
  isConfigured && token ? createClient({ projectId, dataset, apiVersion, token, useCdn: false }) : null

const clean = (v, max) => String(v ?? '').trim().slice(0, max)

export async function submitForm(formData) {
  const kind = clean(formData.get('form'), 40)
  const form = FORMS[kind]
  if (!form) return { ok: false, message: 'This form isn’t recognised. Please refresh the page and try again.' }

  // Bots fill in every field, including the hidden one people never see.
  if (clean(formData.get('website'), 200)) {
    console.warn(`[forms] Ignored a ${kind} submission: the spam trap was filled in.`)
    return { ok: true }
  }

  const { values, errors } = validate(kind, Object.fromEntries(formData))
  if (Object.keys(errors).length) return { ok: false, errors }

  const h = await headers()
  const visitor = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown'
  if (overLimit(visitor, values.email)) {
    console.warn(`[forms] Rate limit reached for ${visitor} (over ${LIMIT} per person or ${LIMIT_PER_ADDRESS} per address in 10 minutes).`)
    return { ok: false, message: 'You’ve sent several forms in a short time. Please wait a few minutes and try again.' }
  }

  if (!writer) {
    console.error('[forms] Can’t save submissions: SANITY_WRITE_TOKEN (or the Sanity project ID) is missing.')
    return { ok: false, message: null }
  }

  const page = clean(formData.get('page'), 200)
  const doc = {
    // The "submission." prefix keeps these private: Sanity never shows documents with a dot
    // in their ID to the public, even though the rest of the site's content is public.
    _id: `submission.${randomUUID()}`,
    _type: kind,
    ...values,
    formName: clean(formData.get('formName'), 120) || form.formName,
    page: page.startsWith('/') ? page : '/',
    submittedAt: new Date().toISOString(),
  }
  try {
    await writer.create(doc)
    return { ok: true, values }
  } catch (err) {
    console.error(`[forms] Couldn’t save a ${kind} submission to Sanity:`, err?.message || err)
    return { ok: false, message: null }
  }
}
