const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tosindavidsat.com.ng').replace(/\/$/, '')

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/studio/', '/api/', '/order/success', '/portal'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
