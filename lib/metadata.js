// Browser-tab titles, Google descriptions and the picture shown when a link is shared.
import { getContent } from './fetch'
import { SEO_QUERY } from './queries'
import { imageUrl } from './image'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://tosindavidsat.com.ng'

export async function siteMetadata(pageId, fallback = {}) {
  const { page, settings: s } = (await getContent(SEO_QUERY, { id: pageId || 'homePage' })) || {}
  const name = s?.siteName || 'Oluwatosin David-Sat'
  const title = page?.seo?.title || fallback.title || [name, s?.tagline].filter(Boolean).join(' | ')
  const description = page?.seo?.description || fallback.description || s?.description
  const share = s?.shareImage && imageUrl(s.shareImage, { width: 1200, aspect: 1200 / 630 })
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: name,
      type: 'website',
      ...(share ? { images: [{ url: share, width: 1200, height: 630 }] } : {}),
    },
  }
}
