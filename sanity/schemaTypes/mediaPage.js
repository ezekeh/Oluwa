import { defineType, defineField } from 'sanity'
import { ImagesIcon } from '@sanity/icons/Images'
import { line, para, section } from './helpers'

export const mediaPage = defineType({
  name: 'mediaPage',
  title: 'Media & press page',
  type: 'document',
  icon: ImagesIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:80}), para('text','Intro text',{max:260})], { group: 'page' }),
    section('pressKit', 'Press kit / contact', [line('title','Heading'), para('text','Text')], { group:'page' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Media & press page' }) },
})
