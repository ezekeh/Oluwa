// Small shortcuts for describing editor fields, so each page's file reads like a list
// of "what can be edited", e.g.  line('title', 'Headline', { max: 60 }).
import { defineField } from 'sanity'

// "required" blocks publishing; "max" only shows a yellow warning.
const rules = ({ required, max, maxNote, maxItems }) => (r) =>
  [
    required && r.required().error('This is needed for the page to look right.'),
    max && r.max(max).warning(maxNote || `Keep it under ${max} characters so it fits the design.`),
    maxItems && r.max(maxItems).error(`This section has room for ${maxItems} at most.`),
  ].filter(Boolean)

const field = (type, name, title, opts = {}) => {
  const { required, max, maxNote, maxItems, ...rest } = opts
  return defineField({
    name,
    title,
    type,
    ...(required || max || maxItems ? { validation: rules({ required, max, maxNote, maxItems }) } : {}),
    ...rest,
  })
}

/** One line of text (headlines, labels). */
export const line = (name, title, opts) => field('string', name, title, opts)

/** A short paragraph (no formatting). */
export const para = (name, title, opts) => field('text', name, title, { rows: 3, ...opts })

/** Paragraphs with bold, italic and links (like a mini Word document). */
export const rich = (name, title, opts) => field('richText', name, title, opts)

/** A button: its text and where it goes. */
export const button = (name, title, opts) => field('link', name, title, opts)

/** A short video from Cloudinary. */
export const video = (name, title, opts) => field('videoClip', name, title, opts)

/** A photo uploaded to Sanity, with a hotspot and a description. */
export const photo = (name, title, opts = {}) =>
  field('image', name, title, {
    options: { hotspot: true },
    description:
      'After uploading, click the crop icon and drag the circle onto the most important part (usually a face). It stays visible on every screen size.',
    fields: [
      defineField({
        name: 'alt',
        title: 'Describe the photo',
        type: 'string',
        description: 'Read aloud to blind visitors and used by Google. Example: "Oluwatosin speaking to students at a school assembly".',
      }),
    ],
    ...opts,
  })

/** A list of things (cards, steps, bullet points). */
export const list = (name, title, of, opts) => field('array', name, title, { of, ...opts })

/** A list of short text lines (bullet points, form options, chips). */
export const lines = (name, title, opts) => list(name, title, [{ type: 'string' }], opts)

/** A group of fields shown together, e.g. one section of a page. */
export const section = (name, title, fields, opts = {}) =>
  field('object', name, title, { fields, options: { collapsible: false }, ...opts })
