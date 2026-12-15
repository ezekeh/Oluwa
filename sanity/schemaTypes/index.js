import { link, videoClip, media, richText, ctaBand, seo } from './objects'
import { siteSettings } from './siteSettings'
import { book } from './book'
import { bookLaunch } from './bookLaunch'
import { homePage } from './homePage'
import { aboutPage } from './aboutPage'
import { booksPage } from './booksPage'
import { coachingPage } from './coachingPage'
import { eventsPage } from './eventsPage'
import { contactPage } from './contactPage'
import { privacyPage } from './privacyPage'
import { submissionTypes } from './submissions'
import { FORM_TYPES } from '../../lib/forms'

export const schemaTypes = [
  // Building blocks
  link,
  videoClip,
  media,
  richText,
  ctaBand,
  seo,
  // Documents
  siteSettings,
  book,
  bookLaunch,
  homePage,
  aboutPage,
  booksPage,
  coachingPage,
  eventsPage,
  contactPage,
  privacyPage,
  // What visitors send through the forms
  ...submissionTypes,
]

// Documents that exist exactly once (one Home page, one Site settings...).
// Editors can change them but not delete or duplicate them.
export const SINGLETONS = ['siteSettings', 'bookLaunch', 'homePage', 'aboutPage', 'booksPage', 'coachingPage', 'eventsPage', 'contactPage', 'privacyPage']

// Form submissions: created only by the website's forms. Editors can read and delete them.
export const SUBMISSION_TYPES = FORM_TYPES
