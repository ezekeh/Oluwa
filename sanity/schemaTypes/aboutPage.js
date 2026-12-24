import { defineType, defineField } from 'sanity'
import { UserIcon } from '@sanity/icons/User'
import { line, para, rich, button, photo, list, section } from './helpers'

export const FACT_ICONS = [
  { title: 'Map pin', value: 'pin' },
  { title: 'Heart', value: 'heart' },
  { title: 'Graduation cap', value: 'cap' },
  { title: 'Book', value: 'book' },
  { title: 'Microphone', value: 'mic' },
  { title: 'People', value: 'people' },
]

export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'About page',
  type: 'document',
  icon: UserIcon,
  groups: [
    { name: 'hero', title: 'Top of page', default: true },
    { name: 'story', title: 'My full story' },
    { name: 'journey', title: 'Journey' },
    { name: 'beliefs', title: 'Beliefs' },
    { name: 'impact', title: 'Impact' },
    { name: 'end', title: 'Bottom call to action' },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    section(
      'hero',
      'Top of page',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { required: true, max: 50 }),
        para('text', 'Text', { max: 240 }),
        button('primary', 'Main button'),
        button('secondary', 'Second button'),
        photo('image', 'Portrait photo', { required: true }),
      ],
      { group: 'hero' },
    ),
    list(
      'facts',
      'Quick facts (the four boxes under the top section)',
      [
        {
          type: 'object',
          name: 'fact',
          fields: [
            defineField({ name: 'icon', title: 'Icon', type: 'string', options: { list: FACT_ICONS } }),
            line('text', 'Fact', { required: true, max: 50 }),
          ],
          preview: { select: { title: 'text', subtitle: 'icon' } },
        },
      ],
      { group: 'hero', maxItems: 4 },
    ),

    section(
      'experience',
      'Experience & expertise (cards after the quick facts)',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        list(
          'items',
          'Cards',
          [
            {
              type: 'object',
              name: 'expertise',
              fields: [
                defineField({ name: 'icon', title: 'Icon', type: 'string', options: { list: FACT_ICONS } }),
                line('title', 'Title', { required: true, max: 50 }),
                para('text', 'Text', { max: 200 }),
              ],
              preview: { select: { title: 'title', subtitle: 'text' } },
            },
          ],
          { maxItems: 6, description: 'Her professional journey: roles, coaching, speaking, the foundation, books, her approach. Leave empty to use the built-in six cards.' },
        ),
      ],
      { group: 'hero' },
    ),

    section(
      'story',
      'My full story',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 30 }),
        para('intro', 'One-line introduction'),
        list(
          'chapters',
          'Chapters',
          [
            {
              type: 'object',
              name: 'chapter',
              fields: [line('title', 'Chapter title', { required: true, max: 50 }), rich('body', 'Text', { required: true })],
              preview: { select: { title: 'title' } },
            },
          ],
          { description: 'Drag to reorder. They are numbered automatically, and listed down the side.' },
        ),
        section('quote', 'Big quote', [
          line('text', 'Quote'),
          line('by', 'Who said it'),
          defineField({ name: 'afterChapter', title: 'Show after chapter number', type: 'number', initialValue: 2 }),
        ]),
        section('photo', 'Photo in the story', [
          photo('image', 'Photo'),
          line('caption', 'Caption'),
          defineField({ name: 'afterChapter', title: 'Show after chapter number', type: 'number', initialValue: 3 }),
        ]),
        line('signoff', 'Signature at the end', { description: 'Written in italics, e.g. "Oluwatosin".' }),
      ],
      { group: 'story' },
    ),

    section(
      'journey',
      'Journey',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        list(
          'items',
          'Milestones',
          [
            {
              type: 'object',
              name: 'milestone',
              fields: [
                line('label', 'Small label', { max: 20, description: 'e.g. "Where it began"' }),
                line('title', 'Big word', { required: true, max: 16, description: 'A role or a year, e.g. "Teacher" or "2025"' }),
                para('text', 'Text', { max: 110 }),
                defineField({ name: 'highlight', title: 'Highlight this box (crimson)', type: 'boolean', initialValue: false }),
                button('link', 'Link (optional)'),
              ],
              preview: { select: { title: 'title', subtitle: 'label' } },
            },
          ],
          { description: 'Four per row on large screens: 4 or 8 milestones look best.' },
        ),
      ],
      { group: 'journey' },
    ),

    section(
      'beliefs',
      'What I believe',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        list(
          'items',
          'Beliefs',
          [
            {
              type: 'object',
              name: 'belief',
              fields: [line('title', 'Belief', { required: true, max: 50 }), para('text', 'Explanation', { max: 200 })],
              preview: { select: { title: 'title' } },
            },
          ],
          { maxItems: 6 },
        ),
      ],
      { group: 'beliefs' },
    ),

    section(
      'impact',
      'Impact & foundation',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        rich('body', 'Text'),
        photo('image', 'Photo'),
        button('primary', 'Main button'),
        button('secondary', 'Second button'),
      ],
      { group: 'impact', description: 'The four numbers come from Site settings → Impact numbers.' },
    ),

    defineField({ name: 'cta', title: 'Bottom call to action', type: 'ctaBand', group: 'end' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'About page' }) },
})
