import { defineType, defineField } from 'sanity'
import { MicrophoneIcon } from '@sanity/icons/Microphone'
import { line, para, photo } from './helpers'

export const speakingEngagement = defineType({
  name: 'speakingEngagement',
  title: 'Speaking engagement',
  type: 'document',
  icon: MicrophoneIcon,
  fields: [
    line('title', 'Event / title', { required: true, max: 100 }),
    line('organiser', 'School / organisation', { max: 100 }),
    line('location', 'Location', { max: 80 }),
    defineField({ name: 'date', title: 'Date', type: 'date' }),
    para('description', 'Short note', { max: 220 }),
    photo('photo', 'Photo'),
    defineField({ name: 'featured', title: 'Featured', type: 'boolean', initialValue: false }),
  ],
  orderings: [{ title: 'Date (newest)', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'organiser', media: 'photo' } },
})
