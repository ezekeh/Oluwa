import { defineType, defineField } from 'sanity'
import { StarIcon } from '@sanity/icons/Star'
import { line, para, section } from './helpers'

export const conferencePage = defineType({
  name: 'conferencePage',
  title: 'Purpose Conference page',
  type: 'document',
  icon: StarIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:80}), para('text','Intro text',{max:260})], { group: 'page' }),
    para('whyCreated', 'Why it was created', { group:'page', max: 500 }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Purpose Conference page' }) },
})
