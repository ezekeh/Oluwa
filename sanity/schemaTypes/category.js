import { defineType } from 'sanity'
import { TagIcon } from '@sanity/icons/Tag'
import { line } from './helpers'

export const category = defineType({
  name: 'category',
  title: 'Blog category',
  type: 'document',
  icon: TagIcon,
  fields: [
    line('title', 'Name', { required: true, max: 40 }),
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' } },
  ],
})
