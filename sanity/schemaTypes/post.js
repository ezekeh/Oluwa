import { defineType, defineField } from 'sanity'
import { ComposeIcon } from '@sanity/icons/Compose'
import { line, para, rich, photo } from './helpers'

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  icon: ComposeIcon,
  fields: [
    line('title', 'Title', { required: true, max: 100 }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (r) => r.required() }),
    line('excerpt', 'Short summary', { max: 180 }),
    photo('cover', 'Cover image'),
    defineField({ name: 'category', title: 'Category', type: 'reference', to: [{ type: 'category' }] }),
    defineField({ name: 'publishedAt', title: 'Published', type: 'datetime', initialValue: () => new Date().toISOString() }),
    rich('body', 'Body'),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo' }),
  ],
  orderings: [{ title: 'Published (newest)', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'publishedAt', media: 'cover' } },
})
