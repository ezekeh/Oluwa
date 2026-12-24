import { defineType, defineField } from 'sanity'
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe'
import { line, para, list, section, rich } from './helpers'

export const impactPage = defineType({
  name: 'impactPage',
  title: 'Impact page',
  type: 'document',
  icon: EarthGlobeIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:80}), para('text','Intro text',{max:260})], { group: 'page' }),
    list('initiatives', 'Initiatives', [{ type: 'object', fields: [line('title','Title',{required:true}), para('body','Text',{max:220}), list('points','Bullet points',[{type:'string'}])], preview:{select:{title:'title'}} }], { group:'page' }),
    section('testimonialForm', 'Testimonial invite', [line('eyebrow','Small label'), line('title','Headline'), para('text','Text')], { group:'page' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Impact page' }) },
})
