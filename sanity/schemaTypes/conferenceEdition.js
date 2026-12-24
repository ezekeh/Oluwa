import { defineType, defineField } from 'sanity'
import { PresentationIcon } from '@sanity/icons/Presentation'
import { line, para, photo, list } from './helpers'

export const conferenceEdition = defineType({
  name: 'conferenceEdition',
  title: 'Conference edition',
  type: 'document',
  icon: PresentationIcon,
  fields: [
    line('name', 'Name', { required: true, max: 80 }),
    line('year', 'Year / label', { max: 20 }),
    line('theme', 'Theme', { max: 120 }),
    defineField({ name: 'date', title: 'Date', type: 'date' }),
    line('location', 'Location', { max: 120 }),
    para('description', 'Description', { max: 400 }),
    photo('cover', 'Cover image'),
    list('gallery', 'Gallery', [{ type: 'image', options: { hotspot: true } }]),
    defineField({ name: 'videoUrl', title: 'Highlight video URL', type: 'url' }),
    defineField({ name: 'impactStats', title: 'Impact stats', type: 'array', of: [{ type: 'object', fields: [line('value','Value',{required:true,max:10}), line('label','Label',{required:true,max:40})], preview:{select:{title:'value',subtitle:'label'}} }] }),
    defineField({ name: 'featured', title: 'Featured (latest)', type: 'boolean', initialValue: false }),
  ],
  preview: { select: { title: 'name', subtitle: 'year', media: 'cover' } },
})
