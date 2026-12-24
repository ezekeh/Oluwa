import { defineType, defineField } from 'sanity'
import { ComposeIcon } from '@sanity/icons/Compose'
import { line, para, section } from './helpers'

export const blogPage = defineType({
  name: 'blogPage',
  title: 'Blog page',
  type: 'document',
  icon: ComposeIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:90}), para('text','Intro text',{max:260})], { group: 'page' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Blog page' }) },
})
