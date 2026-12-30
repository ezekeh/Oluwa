import { defineType, defineField } from 'sanity'
import { CogIcon } from '@sanity/icons/Cog'
import { line, para, button, photo, list, section } from './helpers'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'appearance', title: 'Appearance', default: true },
    { name: 'bar', title: 'Launch bar' },
    { name: 'contact', title: 'Contact & social' },
    { name: 'numbers', title: 'Impact numbers' },
    { name: 'footer', title: 'Footer' },
    { name: 'google', title: 'Google & sharing' },
    { name: 'photos', title: 'Stage photo' },
  ],
  fields: [
    defineField({
      name: 'siteTheme',
      title: 'Site theme',
      type: 'string',
      group: 'appearance',
      initialValue: 'dark',
      description: 'Switch the whole website between Dark, Light (white), or System (automatically matches each visitor’s phone or computer). Click Publish to apply.',
      options: {
        list: [
          { title: 'Dark', value: 'dark' },
          { title: 'Light (White)', value: 'light' },
          { title: 'System (Auto)', value: 'system' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    section(
      'announcement',
      'Launch bar (the thin strip at the very top of every page)',
      [
        defineField({ name: 'show', title: 'Show the launch bar', type: 'boolean', initialValue: true }),
        line('tag', 'Tag', { max: 16, description: 'The small pill on the left, e.g. "New book".' }),
        line('boldText', 'Bold text', { max: 50 }),
        line('text', 'Text after it', { max: 30 }),
        button('link', 'Button', { description: 'The bar is hidden on the page it links to.' }),
      ],
      { group: 'bar' },
    ),

    line('email', 'Email address', { group: 'contact', required: true, description: 'Shown on the site so people can email her. (Form messages are saved under Form submissions.)' }),
    line('whatsapp', 'WhatsApp number (digits only, with country code)', {
      group: 'contact',
      required: true,
      description: 'Example: 2348106817785. Book orders open a WhatsApp chat with this number.',
      validation: (r) => r.required().regex(/^\d{8,15}$/, { name: 'digits' }).error('Digits only, starting with the country code, e.g. 2348106817785'),
    }),
    line('phone', 'Phone number as shown on the site', { group: 'contact', description: 'Example: +234 810 681 7785' }),
    line('location', 'Location line', { group: 'contact' }),
    section(
      'socials',
      'Social media links',
      ['instagram', 'facebook', 'x', 'tiktok', 'youtube', 'linkedin'].map((name) =>
        defineField({ name, title: name === 'x' ? 'X (Twitter)' : name[0].toUpperCase() + name.slice(1), type: 'url' }),
      ),
      { group: 'contact', description: 'Leave a box empty to hide that icon.' },
    ),

    list(
      'stats',
      'Impact numbers',
      [
        {
          type: 'object',
          name: 'stat',
          fields: [line('number', 'Number', { required: true, max: 8 }), line('label', 'What it counts', { required: true, max: 60 })],
          preview: { select: { title: 'number', subtitle: 'label' } },
        },
      ],
      {
        group: 'numbers',
        maxItems: 4,
        description: 'Shown on the home page (About section) and the About page. Update them here once and both pages change.',
      },
    ),

    section(
      'newsletter',
      'Newsletter box',
      [line('eyebrow', 'Small label'), line('title', 'Headline', { max: 70 }), para('text', 'Text')],
      { group: 'footer' },
    ),
    line('footerQuote', 'Quote in the footer', { group: 'footer' }),
    line('footerNote', 'Line at the bottom right', { group: 'footer' }),

    line('siteName', 'Site name', { group: 'google', required: true }),
    line('tagline', 'What she does (after the name in Google)', { group: 'google', max: 70 }),
    para('description', 'Description for Google', { group: 'google', max: 160 }),
    photo('shareImage', 'Picture shown when the site is shared on WhatsApp or social media', { group: 'google' }),
    photo('stagePhoto', 'Stage photo', {
      group: 'photos',
      description:
        'The empty stage shown wherever the site talks about the stage: the top of the Speaking page, the "on stage" videos, and the Speaking section of the Events page. After uploading, click the crop icon and drag the circle onto the podium.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
})
