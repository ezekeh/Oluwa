import { defineType, defineField } from 'sanity'
import { MicrophoneIcon } from '@sanity/icons/Microphone'
import { line, para, list, lines, photo, video, button, section } from './helpers'

export const speakingPage = defineType({
  name: 'speakingPage',
  title: 'Speaking page',
  type: 'document',
  icon: MicrophoneIcon,
  groups: [{ name: 'page', title: 'Page', default: true }, { name: 'google', title: 'Google' }],
  fields: [
    section('hero', 'Top of page', [line('eyebrow','Small label'), line('title','Headline',{required:true,max:90}), para('text','Intro text',{max:300})], { group: 'page' }),
    section(
      'profile',
      'Speaker profile',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        para('text', 'About her as a speaker', { rows: 6, max: 600 }),
        lines('credentials', 'Credentials (short list)', { maxItems: 6 }),
        photo('photo', 'Photo', { description: 'If empty, the photo from Home → Meet Oluwatosin is used.' }),
        button('button', 'Button'),
      ],
      { group: 'page', description: 'Who she is as a speaker: what event organisers read first.' },
    ),
    list('topics', 'Keynote topics', [{ type: 'object', fields: [line('title','Title',{required:true}), para('text','Text',{max:180})], preview:{select:{title:'title'}} }], { group:'page' }),
    section(
      'videos',
      'Speaking videos',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        list(
          'items',
          'Videos',
          [
            {
              type: 'object',
              name: 'speakingVideo',
              fields: [
                line('kicker', 'Small line', { max: 30 }),
                line('title', 'Big words', { required: true, max: 14 }),
                line('line', 'Short description', { max: 50 }),
                video('video', 'Video', { required: true }),
              ],
              preview: { select: { title: 'title', subtitle: 'kicker' } },
            },
          ],
          { maxItems: 6, description: 'If empty, the speaking video and highlights from the Events page are shown.' },
        ),
      ],
      { group: 'page' },
    ),
    section('invite', 'Invitation form intro', [line('eyebrow','Small label'), line('title','Headline'), para('text','Text')], { group:'page', description: 'Invitations are saved under Form submissions → Speaking invitations. Testimonials (Testimonials → "Speaking" or "General") appear above this form.' }),
    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Speaking page' }) },
})
