// What each page asks Sanity for, written in GROQ (Sanity's query language).
// Read "*[_id == 'homePage'][0]" as "the document whose ID is homePage".

const BOOKS = `*[_type == "book" && defined(slug.current)] | order(coalesce(order, 999) asc, title asc){
  ..., "slug": slug.current
}`

const LAUNCH = `*[_id == "bookLaunch"][0]{ ..., book->{ ..., "slug": slug.current } }`

// Header, footer and menu: needed on every page.
export const LAYOUT_QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "books": ${BOOKS}
}`

export const HOME_QUERY = `{
  "page": *[_id == "homePage"][0],
  "settings": *[_id == "siteSettings"][0],
  "launch": ${LAUNCH},
  "books": ${BOOKS},
  "testimonials": *[_type == "testimonial" && approved != false] | order(featured desc, _createdAt desc)[0...6]{ _id, name, role, quote, photo, videoUrl, type, relatesTo }
}`

export const ABOUT_QUERY = `{
  "page": *[_id == "aboutPage"][0],
  "settings": *[_id == "siteSettings"][0],
  "testimonials": *[_type == "testimonial" && approved != false] | order(featured desc, _createdAt desc)[0...6]{ _id, name, role, quote, photo, videoUrl, type, relatesTo }
}`

export const BOOKS_QUERY = `{
  "page": *[_id == "booksPage"][0],
  "settings": *[_id == "siteSettings"][0],
  "launch": ${LAUNCH},
  "books": ${BOOKS}
}`

export const COACHING_QUERY = `{
  "page": *[_id == "coachingPage"][0]{ ..., parents{ ..., book->{ ..., "slug": slug.current } } },
  "settings": *[_id == "siteSettings"][0],
  "mentorship": { "pricing": *[_type == "mentorshipProgramme"][0].pricing{ amount, installments[]{ amount, dueAfterMonths }, note } }
}`

export const EVENTS_QUERY = `{
  "page": *[_id == "eventsPage"][0],
  "settings": *[_id == "siteSettings"][0]
}`

export const CONTACT_QUERY = `{
  "page": *[_id == "contactPage"][0],
  "settings": *[_id == "siteSettings"][0]
}`

export const PRIVACY_QUERY = `{
  "page": *[_id == "privacyPage"][0],
  "settings": *[_id == "siteSettings"][0]
}`

// Just the "Google & sharing" box of one page, for the browser-tab title.
export const SEO_QUERY = `{
  "page": *[_id == $id][0]{ seo },
  "settings": *[_id == "siteSettings"][0]{ siteName, tagline, description, shareImage }
}`

export const BLOG_QUERY = `{
  "page": *[_id == "blogPage"][0],
  "posts": *[_type == "post" && defined(slug.current)] | order(publishedAt desc){ ..., "slug": slug.current, category->{title, "slug": slug.current} },
  "categories": *[_type == "category"] | order(title asc){ ..., "slug": slug.current }
}`

export const POST_QUERY = `{
  "post": *[_type == "post" && slug.current == $slug][0]{ ..., "slug": slug.current, category->{title, "slug": slug.current} },
  "settings": *[_id == "siteSettings"][0],
  "related": *[_type == "post" && defined(slug.current) && slug.current != $slug] | order(publishedAt desc)[0...3]{ ..., "slug": slug.current }
}`

export const SPEAKING_QUERY = `{
  "page": *[_id == "speakingPage"][0],
  "settings": *[_id == "siteSettings"][0],
  "events": *[_id == "eventsPage"][0]{
    speaking{ video, cardKicker, cardTitle, cardItalic },
    "highlights": highlights.items[defined(video.url)]{ _key, kicker, title, line, video },
    "audiences": invite.audiences
  },
  "photo": { "image": coalesce(*[_id == "homePage"][0].meet.photo, *[_id == "aboutPage"][0].hero.image) },
  "engagements": *[_type == "speakingEngagement"] | order(date desc, _createdAt desc)[0...12],
  "testimonials": *[_type == "testimonial" && approved != false && (relatesTo == "speaking" || relatesTo == "general")] | order(featured desc, _createdAt desc)[0...6]
}`

export const CONFERENCE_QUERY = `{
  "page": *[_id == "conferencePage"][0],
  "settings": *[_id == "siteSettings"][0],
  "edition": *[_type == "conferenceEdition"] | order(featured desc, date desc)[0],
  "testimonials": *[_type == "testimonial" && approved != false && (relatesTo == "conference" || relatesTo == "general")] | order(featured desc, _createdAt desc)[0...6]
}`

export const TESTIMONIALS_QUERY = `*[_type == "testimonial" && approved != false] | order(featured desc, _createdAt desc){ _id, name, role, quote, photo, videoUrl, type, relatesTo }`

export const TESTIMONIALS_PAGE_QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "testimonials": ${TESTIMONIALS_QUERY}
}`

export const MEDIA_QUERY = `{
  "page": *[_id == "mediaPage"][0],
  "settings": *[_id == "siteSettings"][0],
  "items": *[_type == "mediaItem"] | order(date desc, _createdAt desc)
}`

export const IMPACT_QUERY = `{
  "page": *[_id == "impactPage"][0],
  "settings": *[_id == "siteSettings"][0],
  "testimonials": *[_type == "testimonial" && approved != false] | order(featured desc, _createdAt desc)[0...6]
}`

export const PARTNERSHIP_QUERY = `{
  "page": *[_id == "partnershipPage"][0],
  "settings": *[_id == "siteSettings"][0]
}`
