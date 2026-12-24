import { defineType, defineField } from 'sanity'
import { BookIcon } from '@sanity/icons/Book'
import { line, para, rich, button, list, lines, section } from './helpers'

const titleAndText = (name, title, extra = []) => ({
  type: 'object',
  name,
  title,
  fields: [...extra, line('title', 'Title', { required: true, max: 40 }), para('text', 'Text', { max: 160 })],
  preview: { select: { title: 'title', subtitle: 'text' } },
})

export const booksPage = defineType({
  name: 'booksPage',
  title: 'Shop Books page',
  type: 'document',
  icon: BookIcon,
  groups: [
    { name: 'inside', title: 'Inside the book', default: true },
    { name: 'shop', title: 'Bookshop' },
    { name: 'order', title: 'How to order' },
    { name: 'bulk', title: 'Bulk orders' },
    { name: 'google', title: 'Google' },
  ],
  fields: [
    section(
      'inside',
      'Inside the new book',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 60 }),
        rich('text', 'Text', { description: 'Tip: select the book title and press the I button to put it in italics.' }),
        line('buttonLabel', 'Button text', { description: 'Scrolls down to the order form.' }),
        list(
          'pillars',
          'The three big ideas',
          [
            {
              type: 'object',
              name: 'pillar',
              fields: [
                line('title', 'Word', { required: true, max: 16, description: 'e.g. "Identity"' }),
                line('italic', 'Then in italics', { max: 30, description: 'e.g. "who you are"' }),
                para('text', 'Text', { max: 140 }),
              ],
              preview: { select: { title: 'title', subtitle: 'italic' } },
            },
          ],
          { maxItems: 4 },
        ),
        list('audiences', 'Who it’s for (cards)', [titleAndText('audience', 'Card')], { maxItems: 3 }),
        defineField({
          name: 'parents',
          title: 'Why parents should read it',
          type: 'object',
          options: { collapsible: true, collapsed: false },
          description: 'Shown after the "Who it’s for" cards. Leave empty to use the built-in text.',
          fields: [
            line('eyebrow', 'Small label'),
            line('title', 'Headline', { max: 60 }),
            para('text', 'Text', { max: 280 }),
            lines('points', 'Reasons (short list)', { maxItems: 4 }),
          ],
        }),
      ],
      { group: 'inside', description: 'The top of this page (the big launch) is edited in "Book launch".' },
    ),

    section(
      'shop',
      'Bookshop',
      [line('eyebrow', 'Small label'), line('title', 'Headline', { max: 60 }), para('text', 'Text')],
      { group: 'shop', description: 'The books are edited in "Books". Add a book there and it appears here, in the menu and in the order form.' },
    ),

    section(
      'order',
      'How to order',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        list('steps', 'Steps', [titleAndText('step', 'Step')], { maxItems: 4 }),
        line('formTitle', 'Form title'),
        line('whatsappIntro', 'First line of the WhatsApp order message'),
      ],
      { group: 'order', description: 'Orders are saved under Form submissions → Book orders. After ordering, the buyer is offered a button to send the order on WhatsApp too.' },
    ),

    section(
      'bulk',
      'Bulk orders',
      [
        line('eyebrow', 'Small label'),
        line('title', 'Headline', { max: 50 }),
        para('text', 'Text'),
        button('primary', 'Main button'),
        button('secondary', 'Second button'),
      ],
      { group: 'bulk' },
    ),

    defineField({ name: 'seo', title: 'Google & sharing', type: 'seo', group: 'google' }),
  ],
  preview: { prepare: () => ({ title: 'Shop Books page' }) },
})
