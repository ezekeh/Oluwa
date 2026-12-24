import { defineType, defineField } from 'sanity'
import { UsersIcon } from '@sanity/icons/Users'
import { line, para, list, section } from './helpers'

export const partnershipPage = defineType({
  name: 'partnershipPage',
  title: 'Partnership page',
  type: 'document',
  icon: UsersIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:80}), para('text','Intro text',{max:260})], { group: 'page' }),
    list('paths', 'Partnership paths', [{ type: 'object', fields: [line('id','Anchor id',{max:30}), line('title','Title',{required:true}), para('body','Text',{max:220}), list('points','Bullet points',[{type:'string'}])], preview:{select:{title:'title'}} }], { group:'page' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Partnership page' }) },
})
