// Browser-tab titles, Google descriptions, canonical URLs, and Open Graph sharing cards.
import { getContent } from './fetch'
import { SEO_QUERY } from './queries'
import { imageUrl } from './image'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tosindavidsat.com.ng').replace(/\/$/, '')

const PAGE_PATHS = {
  homePage: '/',
  aboutPage: '/about',
  booksPage: '/books',
  coachingPage: '/coaching',
  speakingPage: '/speaking',
  eventsPage: '/events',
  conferencePage: '/purpose-conference',
  impactPage: '/impact',
  partnershipPage: '/partnership',
  mediaPage: '/media',
  blogPage: '/blog',
  contactPage: '/contact',
  privacyPage: '/privacy',
  testimonialsPage: '/testimonials',
  workWithMePage: '/work-with-me',
}

const DEFAULT_HOME_TITLE = 'Oluwatosin David-Sat | Mentorship & Coaching for Teens'
const DEFAULT_HOME_DESCRIPTION =
  'Oluwatosin David-Sat equips teens across schools through 365-day mentorship, youth coaching, practical books, and Pure & Sane social impact.'

export async function siteMetadata(pageId, fallback = {}) {
  const id = pageId || 'homePage'
  const { page, settings: s } = (await getContent(SEO_QUERY, { id })) || {}
  const name = s?.siteName || 'Oluwatosin David-Sat'
  const isHome = !pageId || pageId === 'homePage'
  const rawTitle = page?.seo?.title || fallback.title || (isHome ? DEFAULT_HOME_TITLE : [name, s?.tagline].filter(Boolean).join(' | '))
  const title = isHome && rawTitle.length > 62 ? DEFAULT_HOME_TITLE : rawTitle
  const description = page?.seo?.description || fallback.description || (isHome ? DEFAULT_HOME_DESCRIPTION : s?.description)
  const share = s?.shareImage && imageUrl(s.shareImage, { width: 1200, aspect: 1200 / 630 })
  const path = fallback.path || PAGE_PATHS[id] || '/'
  const canonicalUrl = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
        { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
        { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
      shortcut: ['/favicon.ico'],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: name,
      type: 'website',
      ...(share ? { images: [{ url: share, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(share ? { images: [share] } : {}),
    },
  }
}
