import { defineType, defineField } from 'sanity'
import { MicrophoneIcon } from '@sanity/icons/Microphone'
import { line, para, list, section } from './helpers'

export const speakingPage = defineType({
  name: 'speakingPage',
  title: 'Speaking page',
  type: 'document',
  icon: MicrophoneIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:90}), para('text','Intro text',{max:300})], { group: 'page' }),
    list('topics', 'Topics', [{ type: 'object', fields: [line('title','Title',{required:true}), para('text','Text',{max:180})], preview:{select:{title:'title'}} }], { group:'page' }),
    section('invite', 'Invitation form intro', [line('eyebrow','Small label'), line('title','Headline'), para('text','Text')], { group:'page' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Speaking page' }) },
})
