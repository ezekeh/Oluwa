// What people send through the website's forms. One list per form, built from lib/forms.js
// so the editor always shows exactly what each form asks.
// Submissions are read-only: the coach can read, reply, delete and download them, not edit them.
import { defineType, defineField } from 'sanity'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { UsersIcon } from '@sanity/icons/Users'
import { MicrophoneIcon } from '@sanity/icons/Microphone'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import { BasketIcon } from '@sanity/icons/Basket'
import { BellIcon } from '@sanity/icons/Bell'
import { CommentIcon } from '@sanity/icons/Comment'
import { FORMS, FORM_TYPES, formatWhatsApp } from '../../lib/forms'
import { WhatsAppReply, EmailReply } from '../components/ReplyLinks'

export const SUBMISSION_ICONS = {
  eventRegistration: CalendarIcon,
  mentorshipRequest: UsersIcon,
  speakingInvitation: MicrophoneIcon,
  contactMessage: EnvelopeIcon,
  bookOrderRequest: BasketIcon,
  newsletterSignup: BellIcon,
  testimonialSubmission: CommentIcon,
}

const sentOn = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : ''

function toField(f) {
  const base = { name: f.name, title: f.label }
  switch (f.type) {
    case 'whatsapp':
      return defineField({ ...base, type: 'string', components: { input: WhatsAppReply } })
    case 'email':
      return defineField({ ...base, type: 'string', components: { input: EmailReply } })
    case 'longtext':
      return defineField({ ...base, type: 'text', rows: 5 })
    case 'int':
      return defineField({ ...base, type: 'number' })
    case 'date':
      return defineField({ ...base, type: 'date' })
    case 'consent':
      return defineField({ ...base, title: 'Agreed to be contacted by email and WhatsApp', type: 'boolean' })
    default:
      return defineField({ ...base, type: 'string' })
  }
}

const submissionType = (type) =>
  defineType({
    name: type,
    title: FORMS[type].title,
    type: 'document',
    icon: SUBMISSION_ICONS[type],
    readOnly: true,
    fields: [
      defineField({ name: 'submittedAt', title: 'Sent on', type: 'datetime' }),
      ...FORMS[type].fields.map(toField),
      defineField({ name: 'formName', title: 'Form / event', type: 'string' }),
      defineField({ name: 'page', title: 'Sent from page', type: 'string' }),
    ],
    orderings: [
      { title: 'Newest first', name: 'newest', by: [{ field: 'submittedAt', direction: 'desc' }] },
      { title: 'Oldest first', name: 'oldest', by: [{ field: 'submittedAt', direction: 'asc' }] },
      { title: 'Name A–Z', name: 'name', by: [{ field: 'name', direction: 'asc' }] },
    ],
    preview: {
      select: { name: 'name', whatsapp: 'whatsapp', email: 'email', date: 'submittedAt' },
      prepare: ({ name, whatsapp, email, date }) => ({
        title: name || '(no name)',
        subtitle: [sentOn(date), formatWhatsApp(whatsapp), email].filter(Boolean).join(' · '),
      }),
    },
  })

export const submissionTypes = FORM_TYPES.map(submissionType)
