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
  "books": ${BOOKS}
}`

export const ABOUT_QUERY = `{
  "page": *[_id == "aboutPage"][0],
  "settings": *[_id == "siteSettings"][0]
}`

export const BOOKS_QUERY = `{
  "page": *[_id == "booksPage"][0],
  "settings": *[_id == "siteSettings"][0],
  "launch": ${LAUNCH},
  "books": ${BOOKS}
}`

export const COACHING_QUERY = `{
  "page": *[_id == "coachingPage"][0]{ ..., parents{ ..., book->{ ..., "slug": slug.current } } },
  "settings": *[_id == "siteSettings"][0]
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
