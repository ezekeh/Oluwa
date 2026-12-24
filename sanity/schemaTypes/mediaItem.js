import { defineType, defineField } from 'sanity'
import { PlayIcon } from '@sanity/icons/Play'
import { line, para, photo } from './helpers'

export const mediaItem = defineType({
  name: 'mediaItem',
  title: 'Media / press item',
  type: 'document',
  icon: PlayIcon,
  fields: [
    line('title', 'Title', { required: true, max: 120 }),
    line('outlet', 'Outlet / platform', { max: 80 }),
    defineField({ name: 'type', title: 'Type', type: 'string', options: { list: ['interview','feature','podcast','video','article','news'].map(v=>({title:v[0].toUpperCase()+v.slice(1),value:v})) } }),
    defineField({ name: 'date', title: 'Date', type: 'date' }),
    defineField({ name: 'url', title: 'Link', type: 'url' }),
    para('summary', 'Summary', { max: 220 }),
    photo('image', 'Image'),
  ],
  orderings: [{ title: 'Date (newest)', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'outlet', media: 'image' } },
})
