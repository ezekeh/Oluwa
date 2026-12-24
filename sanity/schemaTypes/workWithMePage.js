import { defineType, defineField } from 'sanity'
import { RocketIcon } from '@sanity/icons/Rocket'
import { line, para, section } from './helpers'

export const workWithMePage = defineType({
  name: 'workWithMePage',
  title: 'Work with me page',
  type: 'document',
  icon: RocketIcon,
  fields: [
    line('title', 'Headline', { max: 90 }),
    para('text', 'Intro text', { max: 260 }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Work with me page' }) },
})
