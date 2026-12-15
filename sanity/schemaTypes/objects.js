// Building blocks reused across pages: buttons, videos, rich text, call-to-action bands.
import { defineType, defineField, defineArrayMember } from 'sanity'
import { DESTINATIONS } from '../../lib/links'
import { line, para, button, photo, video } from './helpers'

export const link = defineType({
  name: 'link',
  title: 'Button',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Button text',
      type: 'string',
      validation: (r) => [r.required(), r.max(40).warning('Short button text works best.')],
    }),
    defineField({
      name: 'to',
      title: 'Goes to',
      type: 'string',
      options: { list: DESTINATIONS },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'url',
      title: 'Page or web address',
      type: 'string',
      description: 'A page on this site starting with "/" (like /books#focus-tracker), or a full address starting with https://',
      hidden: ({ parent }) => parent?.to !== 'custom',
      validation: (r) =>
        r.custom((value, { parent }) => {
          if (parent?.to !== 'custom') return true
          if (!value) return 'Type the address this button should open.'
          return /^(https?:\/\/|mailto:|tel:|\/|#)/.test(value) || 'Start with "/" for a page on this site, or with https://'
        }),
    }),
    defineField({
      name: 'message',
      title: 'Email subject or WhatsApp message',
      type: 'string',
      description: 'Optional. Filled in for the visitor when the email or chat opens.',
      hidden: ({ parent }) => parent?.to !== 'email' && parent?.to !== 'whatsapp',
    }),
  ],
  preview: {
    select: { title: 'label', to: 'to', url: 'url' },
    prepare: ({ title, to, url }) => ({
      title: title || 'Button',
      subtitle: to === 'custom' ? url : DESTINATIONS.find((d) => d.value === to)?.title,
    }),
  },
})

export const videoClip = defineType({
  name: 'videoClip',
  title: 'Video',
  type: 'object',
  description: 'Upload the video to Cloudinary, copy its link, and paste it here.',
  fields: [
    defineField({
      name: 'url',
      title: 'Cloudinary video link',
      type: 'url',
      description: 'Looks like https://res.cloudinary.com/…/video/upload/…/name.mp4 (GIFs uploaded to Cloudinary work too).',
      validation: (r) => [
        r.required(),
        r
          .custom((v) => (!v || /res\.cloudinary\.com/.test(v) ? true : 'Use a Cloudinary link so the site can make a light preview from it.'))
          .warning(),
      ],
    }),
    defineField({
      name: 'previewStart',
      title: 'Preview starts at (seconds)',
      type: 'number',
      description: 'The silent looping preview begins here. Pick a lively moment.',
      initialValue: 0,
      validation: (r) => r.min(0),
    }),
    defineField({
      name: 'previewLength',
      title: 'Preview length (seconds)',
      type: 'number',
      description: '8–10 seconds loads fast. Leave empty to loop the whole video.',
      initialValue: 8,
      validation: (r) => r.min(2).max(60),
    }),
    defineField({
      name: 'focus',
      title: 'Keep in view',
      type: 'number',
      description: 'Cards crop the video. Which part should stay visible?',
      options: {
        list: [
          { title: 'Top', value: 0 },
          { title: 'Upper part', value: 25 },
          { title: 'Just above the middle', value: 40 },
          { title: 'Middle', value: 50 },
          { title: 'Just below the middle', value: 60 },
          { title: 'Lower part', value: 75 },
          { title: 'Near the bottom', value: 85 },
          { title: 'Bottom', value: 100 },
        ],
      },
      initialValue: 50,
    }),
    defineField({
      name: 'zoom',
      title: 'Zoom in',
      type: 'number',
      description: 'Only if needed, e.g. to hide a caption burned into the video.',
      options: {
        list: [
          { title: 'No zoom', value: 1 },
          { title: 'A little', value: 1.15 },
          { title: 'More', value: 1.32 },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 1,
    }),
  ],
  preview: { select: { title: 'url' } },
})

export const media = defineType({
  name: 'media',
  title: 'Photo or video',
  type: 'object',
  fields: [
    defineField({
      name: 'kind',
      title: 'Show a',
      type: 'string',
      options: {
        list: [
          { title: 'Video', value: 'video' },
          { title: 'Photo', value: 'image' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'video',
      validation: (r) => r.required(),
    }),
    video('video', 'Video', { hidden: ({ parent }) => parent?.kind !== 'video' }),
    photo('image', 'Photo', { hidden: ({ parent }) => parent?.kind !== 'image' }),
  ],
})

export const richText = defineType({
  name: 'richText',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [{ title: 'Paragraph', value: 'normal' }],
      lists: [],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [defineField({ name: 'href', title: 'Address', type: 'string', validation: (r) => r.required() })],
          }),
        ],
      },
    }),
  ],
})

export const ctaBand = defineType({
  name: 'ctaBand',
  title: 'Call to action',
  type: 'object',
  fields: [
    line('eyebrow', 'Small label above'),
    line('title', 'Headline', { required: true, max: 60 }),
    para('text', 'Text'),
    button('primary', 'Main button'),
    button('secondary', 'Second button'),
  ],
})

export const seo = defineType({
  name: 'seo',
  title: 'Google & sharing',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    line('title', 'Page title in Google and browser tabs', { max: 70, maxNote: 'Keep it under 70 characters so Google shows it in full.', description: 'Leave empty to use the site name.' }),
    para('description', 'Short description for Google', { max: 160, maxNote: 'Keep it under 160 characters so Google shows it in full.' }),
  ],
})
