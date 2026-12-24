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
import { impactPage } from './impactPage'
import { mediaPage } from './mediaPage'
import { partnershipPage } from './partnershipPage'
import { conferencePage } from './conferencePage'
import { blogPage } from './blogPage'
import { speakingPage } from './speakingPage'
import { workWithMePage } from './workWithMePage'
import { post } from './post'
import { category } from './category'
import { testimonial } from './testimonial'
import { speakingEngagement } from './speakingEngagement'
import { conferenceEdition } from './conferenceEdition'
import { mediaItem } from './mediaItem'
import { submissionTypes } from './submissions'
import { mentorshipProgramme, bookOrder, mentorshipApplication, mentorshipPayment, contactEnquiry } from './leads'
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
  impactPage,
  mediaPage,
  partnershipPage,
  conferencePage,
  blogPage,
  speakingPage,
  workWithMePage,
  mentorshipProgramme,
  post,
  category,
  testimonial,
  speakingEngagement,
  conferenceEdition,
  mediaItem,
  // What visitors send through the forms
  ...submissionTypes,
  // Paid orders, mentorship applications & instalments (read-only in the editor)
  bookOrder,
  mentorshipApplication,
  mentorshipPayment,
  contactEnquiry,
]

// Documents that exist exactly once (one Home page, one Site settings...).
// Editors can change them but not delete or duplicate them.
export const SINGLETONS = ['siteSettings', 'bookLaunch', 'homePage', 'aboutPage', 'booksPage', 'coachingPage', 'eventsPage', 'contactPage', 'privacyPage', 'impactPage', 'mediaPage', 'partnershipPage', 'conferencePage', 'blogPage', 'speakingPage', 'workWithMePage', 'mentorshipProgramme']

// Form submissions: created only by the website's forms. Editors can read and delete them.
export const SUBMISSION_TYPES = FORM_TYPES

// Orders and applications: created only by checkout / applications / payments.
export const LEAD_TYPES = ['bookOrder', 'mentorshipApplication', 'mentorshipPayment', 'contactEnquiry']
