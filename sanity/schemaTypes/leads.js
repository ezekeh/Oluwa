import { defineType, defineField } from 'sanity'

const STATUS = [
  { title: 'Pending', value: 'pending' },
  { title: 'Paid', value: 'paid' },
  { title: 'Partially paid', value: 'partially_paid' },
  { title: 'Failed', value: 'failed' },
  { title: 'Abandoned', value: 'abandoned' },
]

export const mentorshipProgramme = defineType({
  name: 'mentorshipProgramme',
  title: 'Mentorship programme & pricing',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Programme name', type: 'string', initialValue: 'Teen Mentorship Programme' }),
    defineField({
      name: 'pricing',
      title: 'Pricing',
      type: 'object',
      fields: [
        defineField({ name: 'amount', title: 'Total fee (₦)', type: 'number' }),
        defineField({
          name: 'installments',
          title: 'Instalment plan',
          type: 'array',
          of: [{ type: 'object', fields: [
            defineField({ name: 'amount', title: 'Amount (₦)', type: 'number', validation: (r) => r.required() }),
            defineField({ name: 'dueAfterMonths', title: 'Due after (months from acceptance)', type: 'number', initialValue: 0 }),
            defineField({ name: 'label', title: 'Label', type: 'string' }),
          ] }],
        }),
      ],
    }),
  ],
  preview: { select: { title: 'title' } },
})

export const bookOrder = defineType({
  name: 'bookOrder',
  title: 'Book order (paid or WhatsApp)',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'submittedAt', title: 'Received', type: 'datetime' }),
    defineField({ name: 'name', title: 'Name', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'whatsapp', title: 'WhatsApp', type: 'string' }),
    defineField({ name: 'phone', title: 'Phone', type: 'string' }),
    defineField({ name: 'bookTitle', title: 'Book', type: 'string' }),
    defineField({ name: 'format', title: 'Format', type: 'string' }),
    defineField({ name: 'copies', title: 'Copies', type: 'number' }),
    defineField({ name: 'amount', title: 'Amount (₦)', type: 'number' }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'state', title: 'State', type: 'string' }),
    defineField({ name: 'country', title: 'Country', type: 'string' }),
    defineField({ name: 'note', title: 'Note', type: 'text', rows: 3 }),
    defineField({ name: 'status', title: 'Payment status', type: 'string', options: { list: STATUS }, initialValue: 'pending' }),
    defineField({ name: 'txRef', title: 'Transaction reference', type: 'string' }),
    defineField({ name: 'flutterwaveId', title: 'Flutterwave ID', type: 'number' }),
    defineField({ name: 'paidAt', title: 'Paid at', type: 'datetime' }),
    defineField({ name: 'downloadUrl', title: 'Download URL', type: 'url' }),
  ],
  orderings: [{ title: 'Newest first', name: 'newest', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: { name: 'name', book: 'bookTitle', amount: 'amount', status: 'status' },
    prepare: ({ name, book, amount, status }) => ({ title: `${name || '(no name)'} — ${book || 'Book'}`, subtitle: [status, amount && `₦${amount}`].filter(Boolean).join(' · ') }),
  },
})

export const mentorshipApplication = defineType({
  name: 'mentorshipApplication',
  title: 'Mentorship application',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'submittedAt', title: 'Received', type: 'datetime' }),
    defineField({ name: 'parentName', title: 'Parent / guardian', type: 'string' }),
    defineField({ name: 'studentName', title: 'Student', type: 'string' }),
    defineField({ name: 'studentAge', title: 'Age', type: 'number' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'whatsapp', title: 'WhatsApp', type: 'string' }),
    defineField({ name: 'phone', title: 'Phone', type: 'string' }),
    defineField({ name: 'school', title: 'School', type: 'string' }),
    defineField({ name: 'programme', title: 'Programme', type: 'string' }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'message', title: 'Message', type: 'text', rows: 4 }),
    defineField({ name: 'whyInterested', title: 'Why interested', type: 'text', rows: 3 }),
    defineField({ name: 'amount', title: 'Agreed fee (₦)', type: 'number' }),
    defineField({ name: 'paymentPlan', title: 'Payment plan', type: 'string', options: { list: ['full', 'installments'] } }),
    defineField({ name: 'installmentPlan', title: 'Instalment snapshot', type: 'array', of: [{ type: 'object', fields: [
      defineField({ name: 'amount', type: 'number' }),
      defineField({ name: 'dueAfterMonths', type: 'number' }),
    ] }] }),
    defineField({ name: 'status', title: 'Status', type: 'string', options: { list: STATUS }, initialValue: 'pending' }),
    defineField({ name: 'portalToken', title: 'Family portal token', type: 'string' }),
    defineField({ name: 'txRef', title: 'Transaction reference', type: 'string' }),
    defineField({ name: 'confirmedAt', title: 'Accepted at', type: 'datetime' }),
    defineField({ name: 'welcomeSentAt', title: 'Welcome email sent', type: 'datetime' }),
    defineField({ name: 'reminderStage', title: 'Reminder stage', type: 'number' }),
    defineField({ name: 'lastReminderAt', title: 'Last reminder', type: 'datetime' }),
  ],
  orderings: [{ title: 'Newest first', name: 'newest', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: { parent: 'parentName', student: 'studentName', status: 'status' },
    prepare: ({ parent, student, status }) => ({ title: `${parent || '(no parent)'} — ${student || 'Student'}`, subtitle: status }),
  },
})

export const mentorshipPayment = defineType({
  name: 'mentorshipPayment',
  title: 'Mentorship instalment',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'application', title: 'Application', type: 'reference', to: [{ type: 'mentorshipApplication' }] }),
    defineField({ name: 'installmentIndex', title: 'Instalment #', type: 'number' }),
    defineField({ name: 'amount', title: 'Amount (₦)', type: 'number' }),
    defineField({ name: 'dueDate', title: 'Due date', type: 'date' }),
    defineField({ name: 'status', title: 'Status', type: 'string', options: { list: STATUS }, initialValue: 'pending' }),
    defineField({ name: 'txRef', title: 'Transaction reference', type: 'string' }),
    defineField({ name: 'chargeId', title: 'Flutterwave charge ID', type: 'string' }),
    defineField({ name: 'paidAt', title: 'Paid at', type: 'datetime' }),
  ],
  preview: {
    select: { amount: 'amount', status: 'status', index: 'installmentIndex' },
    prepare: ({ amount, status, index }) => ({ title: `Instalment ${(index ?? 0) + 1} — ₦${amount || 0}`, subtitle: status }),
  },
})

export const contactEnquiry = defineType({
  name: 'contactEnquiry',
  title: 'Ops enquiry',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'submittedAt', title: 'Received', type: 'datetime' }),
    defineField({ name: 'name', type: 'string' }),
    defineField({ name: 'email', type: 'string' }),
    defineField({ name: 'phone', type: 'string' }),
    defineField({ name: 'whatsapp', type: 'string' }),
    defineField({ name: 'topic', type: 'string' }),
    defineField({ name: 'message', type: 'text', rows: 4 }),
    defineField({ name: 'source', type: 'string' }),
    defineField({ name: 'status', type: 'string', options: { list: ['new', 'responded'] }, initialValue: 'new' }),
  ],
})
