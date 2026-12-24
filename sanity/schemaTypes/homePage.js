import { defineType, defineField } from 'sanity'
import { HomeIcon } from '@sanity/icons/Home'
import { DESTINATIONS } from '../../lib/links'
import { line, para, button, photo, video, list, lines, section } from './helpers'

// "Goes to" for things that are themselves links (cards), so they don't need button text.
export const destinationFields = [
  defineField({ name: 'to', title: 'Goes to', type: 'string', options: { list: DESTINATIONS } }),
  defineField({
    name: 'url',
    title: 'Page or web address',
    type: 'string',
    hidden: ({ parent }) => parent?.to !== 'custom',
  }),
]

const workCard = {
  type: 'object',
  name: 'workCard',
  title: 'Card',
  fields: [
    line('kicker', 'Small line at the top', { max: 30, initialValue: 'Oluwatosin David-Sat' }),
    line('title', 'Big word', { required: true, max: 12, description: 'One short word looks best, e.g. "Speaking".' }),
    line('sub', 'Second line (plain)', { max: 24 }),
    line('subItalic', 'Second line (italic part)', { max: 24 }),
    line('line', 'Short description', { max: 60 }),
    ...destinationFields,
    defineField({ name: 'media', title: 'Photo or video', type: 'media', validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'line', media: 'media.image', kind: 'media.kind' },
    prepare: ({ title, subtitle, media, kind }) => ({ title, subtitle: (kind === 'video' ? '▶ ' : '') + (subtitle || ''), media }),
  },
}

export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'hero', title: 'Top of page', default: true },
    { name: 'work', title: 'What I do cards' },
    { name: 'about', title: 'About section' },
    { name: 'books', title: 'Books shelf' },
    { name: 'end', title: 'Bottom call to action' },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    section(
      'hero',
      'Top of page',
      [
        para('headline', 'Headline', {
          required: true,
          max: 100,
          rows: 3,
          description: 'Up to 100 characters. Press Enter to start a new line. Longer headlines are set a little smaller so they still fit.',
        }),
        para('subtitle', 'Text under the headline', { max: 110 }),
        button('button', 'Main button', { description: 'e.g. "Invite Me to Speak" → Speaking.' }),
        button('secondary', 'Second button', { description: 'e.g. "Explore My Programmes" → Coaching.' }),
        photo('image', 'Background photo', { required: true, description: 'A wide (landscape) photo. Drag the hotspot onto her face.' }),
        photo('phoneImage', 'Phone version of the photo (optional)', {
          description: 'A tall (portrait) photo for phones. If empty, the background photo is cropped automatically.',
        }),
      ],
      { group: 'hero' },
    ),
    section(
      'event',
      'Video card (bottom right of the top section)',
      [
        line('label', 'Label above the card', { max: 24 }),
        line('kicker', 'Small line', { max: 30 }),
        line('name', 'Big word', { max: 10 }),
        line('sub', 'Last line (plain)', { max: 16 }),
        line('subItalic', 'Last line (italic part)', { max: 16 }),
        video('video', 'Video', { required: true }),
      ],
      { group: 'hero' },
    ),

    section(
      'paths',
      'How can I help you? (one card per kind of visitor)',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Section headline', { max: 50 }),
        list(
          'cards',
          'Cards',
          [
            {
              type: 'object',
              name: 'pathCard',
              title: 'Card',
              fields: [
                line('who', 'Who it’s for', { required: true, max: 30, description: 'e.g. "Parents", "Schools", "Conference organisers".' }),
                line('title', 'What they can do', { required: true, max: 40 }),
                para('text', 'One line about it', { max: 110 }),
                button('link', 'Button'),
              ],
              preview: { select: { title: 'who', subtitle: 'title' } },
            },
          ],
          { maxItems: 6, description: 'Shown right under the top of the page. Leave empty to use the built-in five cards.' },
        ),
      ],
      { group: 'hero' },
    ),

    section(
      'work',
      'What I do',
      [
        line('title', 'Section headline', { max: 40 }),
        button('more', 'Link next to the headline'),
        list('cards', 'Cards', [workCard], { description: 'Drag to reorder. Videos first looks most lively.' }),
      ],
      { group: 'work' },
    ),

    section(
      'meet',
      'About section',
      [
        line('eyebrow', 'Small label'),
        para('title', 'Headline', { max: 90 }),
        para('text', 'Text', { rows: 5 }),
        lines('expertise', 'Experience (short list under the text)', {
          maxItems: 6,
          description: 'Her professional background at a glance, e.g. "Former teacher, counsellor & Vice Principal".',
        }),
        photo('photo', 'Photo'),
        line('caption', 'Photo caption', { max: 40 }),
        button('primary', 'Main button', { description: 'Tip: point it to "About → My story".' }),
        button('secondary', 'Second button'),
      ],
      { group: 'about', description: 'The four numbers come from Site settings → Impact numbers.' },
    ),

    section(
      'shelf',
      'Books shelf',
      [line('eyebrow', 'Small label'), line('title', 'Headline', { max: 60 }), button('button', 'Button')],
      { group: 'books', description: 'The books themselves come from "Books". The launch section above it is edited in "Book launch".' },
    ),

    defineField({ name: 'cta', title: 'Bottom call to action', type: 'ctaBand', group: 'end' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Home page' }) },
})
