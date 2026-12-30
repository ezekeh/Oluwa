const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tosindavidsat.com.ng').replace(/\/$/, '')

export default function sitemap() {
  const paths = [
    '', '/about', '/books', '/coaching', '/events', '/speaking',
    '/purpose-conference', '/impact', '/testimonials', '/partnership', '/work-with-me',
    '/media', '/blog', '/contact', '/privacy',
  ]
  return paths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.7,
  }))
}
