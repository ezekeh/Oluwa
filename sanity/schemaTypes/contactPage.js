import { defineType, defineField } from 'sanity'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import { line, para, lines } from './helpers'

export const contactPage = defineType({
  name: 'contactPage',
  title: 'Contact page',
  type: 'document',
  icon: EnvelopeIcon,
  groups: [
    { name: 'page', title: 'Page', default: true },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    line('eyebrow', 'Small label', { group: 'page' }),
    line('title', 'Headline', { group: 'page', max: 50, required: true }),
    para('text', 'Text under the headline', { group: 'page' }),
    line('formTitle', 'Form title', { group: 'page' }),
    lines('subjects', '"What’s it about?" options', {
      group: 'page',
      description: 'The choices in the form’s first dropdown. Messages are saved under Form submissions → Contact messages.',
    }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Contact page' }) },
})
