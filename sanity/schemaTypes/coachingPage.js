import { defineType, defineField } from 'sanity'
import { UsersIcon } from '@sanity/icons/Users'
import { line, para, button, photo, list, lines, section } from './helpers'
import { FACT_ICONS } from './aboutPage'

export const coachingPage = defineType({
  name: 'coachingPage',
  title: 'Coaching page',
  type: 'document',
  icon: UsersIcon,
  groups: [
    { name: 'hero', title: 'Top of page', default: true },
    { name: 'mentorship', title: 'Mentorship' },
    { name: 'parents', title: 'Parent counselling' },
    { name: 'schools', title: 'Schools' },
    { name: 'apply', title: 'Application form' },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    section(
      'hero',
      'Top of page',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { required: true, max: 70 }),
        para('text', 'Text', { max: 220 }),
        button('primary', 'Main button'),
        button('secondary', 'Second button'),
        photo('image', 'Photo', { required: true }),
      ],
      { group: 'hero' },
    ),

    section(
      'mentorship',
      '365-day mentorship',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        para('text', 'Text', { rows: 4 }),
        lines('points', 'What it covers (ticked list)'),
        line('buttonLabel', 'Apply button text', { description: 'Opens the form below with the first programme already chosen.' }),
        photo('image', 'Photo'),
        line('tagNumber', 'Number on the photo', { max: 6 }),
        line('tagText', 'Text on the photo', { max: 30 }),
        list(
          'steps',
          'How it works (steps)',
          [
            {
              type: 'object',
              name: 'step',
              fields: [line('title', 'Step', { required: true, max: 20 }), para('text', 'Text', { max: 110 })],
              preview: { select: { title: 'title', subtitle: 'text' } },
            },
          ],
          { maxItems: 4 },
        ),
      ],
      { group: 'mentorship' },
    ),

    section(
      'parents',
      'Parent counselling',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        para('text', 'Text', { rows: 4 }),
        lines('points', 'What it covers (ticked list)'),
        line('buttonLabel', 'Book button text', { description: 'Opens the form below with the second programme already chosen.' }),
        defineField({ name: 'media', title: 'Photo or video', type: 'media' }),
        line('tag', 'Text on the photo', { max: 30 }),
        defineField({
          name: 'book',
          title: 'Book to read alongside (optional)',
          type: 'reference',
          to: [{ type: 'book' }],
        }),
        line('bookLabel', 'Label above the book', { initialValue: 'Read alongside' }),
      ],
      { group: 'parents' },
    ),

    section(
      'schools',
      'Schools & organisations',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        para('text', 'Text'),
        button('button', 'Button'),
        list(
          'offers',
          'What she offers',
          [
            {
              type: 'object',
              name: 'offer',
              fields: [
                defineField({ name: 'icon', title: 'Icon', type: 'string', options: { list: FACT_ICONS } }),
                line('title', 'Title', { required: true, max: 30 }),
                para('text', 'Text', { max: 160 }),
              ],
              preview: { select: { title: 'title', subtitle: 'text' } },
            },
          ],
          { maxItems: 6 },
        ),
      ],
      { group: 'schools' },
    ),

    section(
      'apply',
      'Application form',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        para('text', 'Text'),
        lines('programmes', '"I’m interested in" options', {
          description: 'Keep the mentorship first and parent counselling second: the buttons above pre-select them.',
        }),
      ],
      { group: 'apply', description: 'Applications are saved in the editor under Form submissions → Mentorship requests.' },
    ),

    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Coaching page' }) },
})
