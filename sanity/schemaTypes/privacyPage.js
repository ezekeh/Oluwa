import { defineType, defineField, defineArrayMember } from 'sanity'
import { LockIcon } from '@sanity/icons/Lock'
import { line, para, rich, list } from './helpers'

export const privacyPage = defineType({
  name: 'privacyPage',
  title: 'Privacy page',
  type: 'document',
  icon: LockIcon,
  groups: [
    { name: 'page', title: 'Page', default: true },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    line('title', 'Headline', { group: 'page', max: 50, required: true }),
    para('intro', 'Introduction', { group: 'page' }),
    defineField({
      name: 'updated',
      title: 'Last updated',
      type: 'date',
      group: 'page',
      description: 'Change this date whenever you change the policy.',
      options: { dateFormat: 'D MMMM YYYY' },
    }),
    list(
      'sections',
      'Sections',
      [
        defineArrayMember({
          type: 'object',
          name: 'policySection',
          title: 'Section',
          fields: [line('heading', 'Heading', { required: true, max: 60 }), rich('body', 'Text')],
          preview: { select: { title: 'heading' } },
        }),
      ],
      { group: 'page', description: 'Drag to reorder. Keep it short and in plain words.' },
    ),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Privacy page' }) },
})
