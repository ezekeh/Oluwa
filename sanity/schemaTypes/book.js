import { defineType, defineField } from 'sanity'
import { BookIcon } from '@sanity/icons/Book'
import { line, para, photo } from './helpers'

export const TILE_COLOURS = [
  { title: 'Crimson', value: 'crimson' },
  { title: 'Magenta', value: 'magenta' },
  { title: 'Purple', value: 'purple' },
  { title: 'Ember (orange)', value: 'ember' },
]

export const book = defineType({
  name: 'book',
  title: 'Book',
  type: 'document',
  icon: BookIcon,
  fields: [
    line('title', 'Book title', { required: true, max: 50 }),
    defineField({
      name: 'slug',
      title: 'Web address name',
      type: 'slug',
      description: 'Click "Generate". Used in links to this book, e.g. /books#focus-tracker',
      options: { source: 'title', maxLength: 60 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'isNew',
      title: 'Mark as NEW',
      type: 'boolean',
      description: 'Adds a "New" badge in the menu, on the bookshop and on the home page shelf.',
      initialValue: false,
    }),
    line('audience', 'Who it’s for', { max: 30, description: 'Short, e.g. "For teenagers".' }),
    line('subtitle', 'Subtitle', { max: 80 }),
    para('description', 'Short description', { max: 220 }),
    photo('cover', 'Cover', {
      required: true,
      description:
        'Upload the cover with its background removed (a PNG with a transparent background), so it sits nicely on the coloured tiles. Canva’s "Background Remover" can do this.',
    }),
    line('price', 'Price (optional)', { description: 'For example ₦7,500. Leave empty and buyers ask on WhatsApp.' }),
    defineField({
      name: 'available',
      title: 'Available for online checkout',
      type: 'boolean',
      initialValue: true,
      description: 'Turn off to hide the Buy online button (buyers can still order on WhatsApp).',
    }),
    line('softCopyPrice', 'Soft copy price (optional)', { description: 'e.g. ₦3,500. Leave blank to use the main price for a hard copy only.' }),
    line('hardCopyPrice', 'Hard copy price (optional)', { description: 'e.g. ₦7,500. Leave blank to use the main price.' }),
    defineField({
      name: 'softCopyUrl',
      title: 'Soft copy download link',
      type: 'url',
      description: 'Sent to buyers after successful payment for a soft copy.',
    }),
    defineField({
      name: 'softCopyFile',
      title: 'Or upload the soft copy file',
      type: 'file',
      description: 'Upload the PDF here instead of pasting a link; the download link is resolved automatically.',
    }),
    defineField({
      name: 'tile',
      title: 'Tile colour in the bookshop',
      type: 'string',
      options: { list: TILE_COLOURS, layout: 'radio', direction: 'horizontal' },
      initialValue: 'purple',
    }),
    defineField({
      name: 'order',
      title: 'Position on the shelf',
      type: 'number',
      description: '1 = first. Books without a number go last.',
    }),
  ],
  orderings: [{ title: 'Shelf position', name: 'shelf', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', subtitle: 'audience', media: 'cover', isNew: 'isNew' },
    prepare: ({ title, subtitle, media, isNew }) => ({ title, subtitle: [isNew && 'NEW', subtitle].filter(Boolean).join(' · '), media }),
  },
})
