import { defineType, defineField } from 'sanity'
import { RocketIcon } from '@sanity/icons/Rocket'
import { line, para, lines } from './helpers'

// The big, colourful "new book" feature: a section on the home page and the top of the bookshop.
export const bookLaunch = defineType({
  name: 'bookLaunch',
  title: 'Book launch',
  type: 'document',
  icon: RocketIcon,
  fields: [
    defineField({
      name: 'book',
      title: 'Which book is being launched?',
      type: 'reference',
      to: [{ type: 'book' }],
      description: 'The cover and order links come from this book.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'showOnHome',
      title: 'Show the launch section on the home page',
      type: 'boolean',
      initialValue: true,
    }),
    line('eyebrow', 'Small label on the home page', { max: 40, description: 'e.g. "New book · Just released"' }),
    line('shopEyebrow', 'Small label on the bookshop', { max: 40, description: 'e.g. "New release · Out now"' }),
    line('titleTop', 'Big title: small first line', { max: 12, description: 'e.g. "The". Can be empty.' }),
    line('titleMain', 'Big title: main words', { required: true, max: 24, description: 'e.g. "Building Blocks"' }),
    line('titleItalic', 'Big title: last line in italics', { max: 24, description: 'e.g. "for Teens"' }),
    line('subtitle', 'Subtitle', { max: 80 }),
    para('text', 'Description', { max: 260 }),
    lines('chips', 'Who it’s for (small tags)', { maxItems: 4 }),
    lines('learn', 'What readers learn (home page)', { maxItems: 4, description: 'Three short points work best. Leave empty to use the built-in ones.' }),
    para('parentsWhy', 'Why parents choose it (home page)', { max: 240, description: 'One or two sentences for parents. Leave empty to use the built-in text.' }),
    line('orderLabel', 'Order button text', { initialValue: 'Order your copy' }),
    line('insideLabel', 'Second button text', { initialValue: 'Inside the book' }),
    line('sealText', 'Text around the round "NEW" seal', { max: 24, initialValue: 'NEW RELEASE • OUT NOW' }),
    lines('marquee', 'Scrolling ribbon phrases', { maxItems: 6, description: 'The moving strip under the section.' }),
  ],
  preview: { prepare: () => ({ title: 'Book launch' }) },
})
