import { defineType, defineField } from 'sanity'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { line, para, rich, button, video, list, lines, section } from './helpers'

export const eventsPage = defineType({
  name: 'eventsPage',
  title: 'Events page',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    { name: 'hero', title: 'Top of page', default: true },
    { name: 'conference', title: 'Purpose Conference' },
    { name: 'highlights', title: 'Highlights' },
    { name: 'register', title: 'Register form' },
    { name: 'speaking', title: 'Speaking' },
    { name: 'invite', title: 'Invitation form' },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    section(
      'hero',
      'Top of page',
      [
        line('eyebrow', 'Small label', { max: 24 }),
        line('kicker', 'Small line above the big word', { max: 30 }),
        line('name', 'Big word', { required: true, max: 10 }),
        line('sub', 'Line under it (plain)', { max: 16 }),
        line('subItalic', 'Line under it (italic part)', { max: 16 }),
        para('text', 'Text', { max: 160 }),
        button('button', 'Main button'),
        line('videoLabel', 'Video button text'),
        video('video', 'Video the button plays'),
        list('reels', 'Three moving clips on the right', [{ type: 'videoClip' }], {
          maxItems: 3,
          description: 'Phone (portrait) videos fit best. Use "Preview starts at" to pick each moment.',
        }),
      ],
      { group: 'hero' },
    ),

    section(
      'conference',
      'About the conference',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 70 }),
        rich('body', 'Text'),
        list(
          'editions',
          'Editions (years)',
          [
            {
              type: 'object',
              name: 'edition',
              fields: [
                line('year', 'Year', { required: true, max: 6, description: 'e.g. 2027, or "Next"' }),
                line('name', 'Name', { max: 40 }),
                para('text', 'Short note', { max: 120 }),
                defineField({ name: 'highlight', title: 'Highlight (use for the next one)', type: 'boolean', initialValue: false }),
              ],
              preview: { select: { title: 'year', subtitle: 'name' } },
            },
          ],
        ),
        list(
          'expect',
          'What to expect',
          [
            {
              type: 'object',
              name: 'point',
              fields: [line('title', 'Title', { required: true, max: 40 }), para('text', 'Text', { max: 120 })],
              preview: { select: { title: 'title' } },
            },
          ],
          { maxItems: 4 },
        ),
      ],
      { group: 'conference' },
    ),

    section(
      'highlights',
      'Highlights',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 40 }),
        list(
          'items',
          'Videos',
          [
            {
              type: 'object',
              name: 'highlight',
              fields: [
                line('kicker', 'Small line', { max: 30 }),
                line('title', 'Big words', { required: true, max: 14 }),
                line('line', 'Short description', { max: 50 }),
                video('video', 'Video', { required: true }),
              ],
              preview: { select: { title: 'title', subtitle: 'kicker' } },
            },
          ],
          { maxItems: 6 },
        ),
      ],
      { group: 'highlights' },
    ),

    section(
      'register',
      'Register interest form',
      [line('eyebrow', 'Small label'), line('title', 'Headline', { max: 40 }), para('text', 'Text'), lines('options', '"I’m registering as" options')],
      { group: 'register', description: 'Registrations are saved in the editor under Form submissions → Purpose Conference registrations.' },
    ),

    section(
      'speaking',
      'Speaking',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        para('text', 'Text'),
        lines('topics', 'Popular topics'),
        para('audiences', 'Audiences', { description: 'Shown after the bold word "Audiences:"' }),
        button('button', 'Button'),
        video('video', 'Video'),
        line('cardKicker', 'Video card: small line', { max: 20 }),
        line('cardTitle', 'Video card: big word', { max: 12 }),
        line('cardItalic', 'Video card: italic line', { max: 20 }),
      ],
      { group: 'speaking' },
    ),

    section(
      'invite',
      'Speaking invitation form',
      [line('eyebrow', 'Small label'), line('title', 'Headline', { max: 40 }), para('text', 'Text'), lines('audiences', '"Audience" options')],
      { group: 'invite', description: 'Invitations are saved in the editor under Form submissions → Speaking invitations.' },
    ),

    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Events page' }) },
})
