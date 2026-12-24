import { defineType, defineField } from 'sanity'
import { CommentIcon } from '@sanity/icons/Comment'
import { line, para, photo } from './helpers'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  icon: CommentIcon,
  fields: [
    line('name', 'Name', { required: true, max: 80 }),
    line('role', 'Role / who they are', { max: 100 }),
    para('quote', 'Quote', { required: true, max: 500 }),
    photo('photo', 'Photo'),
    defineField({ name: 'videoUrl', title: 'Video URL (optional)', type: 'url' }),
    defineField({
      name: 'type', title: 'Type', type: 'string', initialValue: 'parent',
      options: { list: ['parent', 'teen', 'school', 'partner', 'other'].map((v) => ({ title: v[0].toUpperCase() + v.slice(1), value: v })) },
    }),
    defineField({
      name: 'relatesTo', title: 'Relates to', type: 'string', initialValue: 'general',
      options: { list: ['general', 'mentorship', 'speaking', 'conference', 'books'].map((v) => ({ title: v[0].toUpperCase() + v.slice(1), value: v })) },
    }),
    defineField({ name: 'featured', title: 'Featured', type: 'boolean', initialValue: false }),
    defineField({ name: 'approved', title: 'Approved for public display', type: 'boolean', initialValue: true, description: 'Turn off to hide submissions until reviewed.' }),
  ],
  preview: { select: { title: 'name', subtitle: 'role', media: 'photo' } },
})
