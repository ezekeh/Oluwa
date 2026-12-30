// The December 2026 content update (from the client's website review), as a list of changes.
//
// scripts/content-update.mjs writes these to Sanity: it shows them first, backs up the
// documents, and skips any field that someone has edited since this list was written.
// "CONTENT_PREVIEW=1 npm run dev" shows the site with these changes applied, without writing anything.
//
// Each change is one field:
//   { id, path, value, was }       replace, only if the field still holds `was`
//   { id, path, value, ifEmpty }   fill a new field, only if it is still empty
// and { create } adds a whole document if it doesn't exist yet.
import { HOME_PATHS, HOME_EXPERTISE, ABOUT_EXPERIENCE, LAUNCH_EXTRAS, BOOKS_PARENTS, SPEAKER_PROFILE, SPEAKING_VIDEOS, STAGE_PHOTO, PODIUM_PHOTO } from './defaults.js'

const link = (label, to) => ({ _type: 'link', label, to })

export const CHANGES = [
  // Home: two buttons at the top (the headline itself is not changed)
  { id: 'homePage', path: 'hero.button', value: link('Invite Me to Speak', '/speaking'), was: link('Join the mentorship', '/coaching#apply') },
  { id: 'homePage', path: 'hero.secondary', value: link('Explore My Programmes', '/coaching'), ifEmpty: true },
  // Home: "How can I help you?" and her experience
  {
    id: 'homePage',
    path: 'paths',
    ifEmpty: true,
    value: {
      eyebrow: HOME_PATHS.eyebrow,
      title: HOME_PATHS.title,
      cards: HOME_PATHS.cards.map(({ link: l, ...card }) => ({ ...card, _type: 'pathCard', link: { _type: 'link', ...l } })),
    },
  },
  { id: 'homePage', path: 'meet.expertise', value: HOME_EXPERTISE, ifEmpty: true },
  // Speaking links now go to the speaker page
  { id: 'homePage', path: 'work.cards[_key=="k4"].to', value: '/speaking', was: '/events#speaking' },
  { id: 'homePage', path: 'cta.secondary.to', value: '/speaking#invite', was: '/events#invite' },
  { id: 'aboutPage', path: 'cta.secondary.to', value: '/speaking#invite', was: '/events#invite' },
  { id: 'booksPage', path: 'bulk.secondary.to', value: '/speaking#invite', was: '/events#invite' },
  { id: 'coachingPage', path: 'schools.button.to', value: '/speaking#invite', was: '/events#invite' },
  { id: 'eventsPage', path: 'speaking.button.to', value: '/speaking#invite', was: '/events#invite' },
  // 27 secondary schools
  { id: 'siteSettings', path: 'stats[_key=="k1"].number', value: '27', was: '25+' },
  { id: 'siteSettings', path: 'stats[_key=="k1"].label', value: 'Secondary schools visited across Nigeria', was: 'Schools visited across Nigeria' },
  { id: 'homePage', path: 'work.cards[_key=="k8"].line', value: 'Outreach in 27 secondary schools across Nigeria', was: 'Outreach in 25+ schools across Nigeria' },
  {
    id: 'coachingPage',
    path: 'schools.text',
    value: 'Through Pure & Sane Impact Foundation, we’ve reached more than 5,000 students in 27 secondary schools across Nigeria.',
    was: 'Through Pure & Sane Impact Foundation, we’ve reached more than 5,000 students in over 25 schools across Nigeria.',
  },
  {
    id: 'aboutPage',
    path: 'story.chapters[_key=="k12"].body[_key=="ko"].children[_key=="kp"].text',
    value: 'That gave birth to Pure & Sane Impact Foundation, and to the outreach, education and mentorship that has now reached more than 5,000 students in 27 secondary schools across Nigeria.',
    was: 'That gave birth to Pure & Sane Impact Foundation, and to the outreach, education and mentorship that has now reached more than 5,000 students in over 25 schools across Nigeria.',
  },
  // About: experience & expertise
  {
    id: 'aboutPage',
    path: 'experience',
    ifEmpty: true,
    value: { eyebrow: ABOUT_EXPERIENCE.eyebrow, title: ABOUT_EXPERIENCE.title, items: ABOUT_EXPERIENCE.items.map((i) => ({ ...i, _type: 'expertise' })) },
  },
  // Books: what readers learn, why parents choose it
  { id: 'bookLaunch', path: 'learn', value: LAUNCH_EXTRAS.learn, ifEmpty: true },
  { id: 'bookLaunch', path: 'parentsWhy', value: LAUNCH_EXTRAS.parentsWhy, ifEmpty: true },
  { id: 'booksPage', path: 'inside.parents', value: BOOKS_PARENTS, ifEmpty: true },
  // Photos: the clearer podium photo replaces the old one, and the stage photo is set once
  {
    id: 'homePage',
    path: 'meet.photo',
    value: PODIUM_PHOTO,
    was: {
      _type: 'image',
      alt: 'Oluwatosin David-Sat speaking from the podium at the Purpose Conference 2026',
      asset: { _ref: 'image-2891726a2585d57145503352bb6da269be037b95-720x900-jpg', _type: 'reference' },
      crop: { _type: 'sanity.imageCrop', bottom: 0, left: 0, right: 0, top: 0 },
      hotspot: { _type: 'sanity.imageHotspot', height: 0.2, width: 0.2, x: 0.5, y: 0.5 },
    },
  },
  { id: 'siteSettings', path: 'stagePhoto', value: STAGE_PHOTO, ifEmpty: true },
]

// New photos, by the name the changes above use for them, and the file to upload.
// The script uploads each file and puts Sanity's name for it in place of this one.
export const UPLOADS = {
  [PODIUM_PHOTO.asset._ref]: 'public/seed/podium.jpg',
  [STAGE_PHOTO.asset._ref]: 'public/seed/stage.jpg',
}

// The speaking page has never been created in the editor; this makes it editable.
export const CREATE = [
  {
    _id: 'speakingPage',
    _type: 'speakingPage',
    hero: {
      eyebrow: 'Speaking',
      title: 'Invite Oluwatosin to speak to your audience',
      text: 'High-energy, faith-rooted, practical sessions for schools, churches, conferences and youth organisations — shaped by years as a teacher, counsellor and Vice Principal.',
    },
    profile: {
      eyebrow: SPEAKER_PROFILE.eyebrow,
      title: SPEAKER_PROFILE.title,
      text: SPEAKER_PROFILE.text,
      credentials: SPEAKER_PROFILE.credentials,
      button: { _type: 'link', ...SPEAKER_PROFILE.button },
    },
    topics: [
      ['Purpose & Identity', 'Helping young people discover who they are and why they matter.'],
      ['Self-Esteem', 'Building a healthy sense of worth that isn’t swayed by others.'],
      ['Peer Pressure', 'Empowering teenagers to stand firm under social pressure.'],
      ['Healthy Relationships', 'Building friendships and relationships rooted in respect and values.'],
      ['Raising Children with Purpose', 'Practical guidance for parents raising intentional, godly children.'],
      ['Teenage Choices & Consequences', 'How the choices of today shape the future, and how to choose well.'],
    ].map(([title, text], i) => ({ _key: `topic${i + 1}`, _type: 'object', title, text })),
    videos: { eyebrow: SPEAKING_VIDEOS.eyebrow, title: SPEAKING_VIDEOS.title },
    invite: { eyebrow: 'Speaking invitation', title: 'Tell us about your event', text: 'Share a few details and the team will get back to you about availability, topics and fit.' },
    seo: { _type: 'seo', title: 'Speaking | Oluwatosin David-Sat', description: 'Book Oluwatosin David-Sat as a youth-development speaker for schools, churches, conferences and parent events.' },
  },
]

// ── Reading and writing a field by its path, e.g. stats[_key=="k1"].number ──

const parsePath = (path) =>
  [...path.matchAll(/([^.[\]]+)(?:\[(?:_key=="([^"]+)"|(\d+))\])?/g)].map(([, name, key, index]) => ({ name, key, index: index && Number(index) }))

const step = (node, { name, key, index }) => {
  const v = node?.[name]
  if (key !== undefined) return Array.isArray(v) ? v.find((x) => x?._key === key) : undefined
  if (index !== undefined) return Array.isArray(v) ? v[index] : undefined
  return v
}

export const getAt = (doc, path) => parsePath(path).reduce((node, s) => step(node, s), doc)

/** Sets a field in a plain copy of a document (for the preview). Returns false if the path doesn't exist. */
export function setAt(doc, path, value) {
  const steps = parsePath(path)
  const last = steps.pop()
  let node = doc
  for (const s of steps) {
    let next = step(node, s)
    if (next === undefined && s.key === undefined && s.index === undefined) next = node[s.name] = {}
    if (!next || typeof next !== 'object') return false
    node = next
  }
  if (last.key !== undefined || last.index !== undefined) return false
  node[last.name] = value
  return true
}

const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).some((k) => !k.startsWith('_')))
const same = (a, b) => JSON.stringify(strip(a)) === JSON.stringify(strip(b))
const strip = (v) =>
  Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== '_type').sort().map(([k, x]) => [k, strip(x)])) : v

/** What would happen to one change, given the document as it is now. */
export function check(change, doc) {
  if (!doc) return { action: 'skip', why: 'document not found' }
  const now = getAt(doc, change.path)
  if (same(now, change.value)) return { action: 'done', why: 'already updated' }
  if (change.ifEmpty) return isEmpty(now) ? { action: 'apply' } : { action: 'skip', why: 'someone has already filled this in' }
  if (same(now, change.was)) return { action: 'apply' }
  return { action: 'skip', why: `it was changed in the editor (now ${JSON.stringify(now)?.slice(0, 80)})` }
}

/** Applies every change that check() allows to plain copies of the documents (used by the preview). */
export function applyChanges(docs) {
  const byId = new Map(docs.map((d) => [d._id, d]))
  for (const c of CHANGES) {
    const doc = byId.get(c.id)
    if (doc && check(c, doc).action === 'apply') setAt(doc, c.path, structuredClone(c.value))
  }
  for (const d of CREATE) if (!byId.has(d._id)) docs.push(structuredClone(d))
  return docs
}
