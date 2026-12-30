// The frame around every page: fonts, launch bar, menu, footer and the pop-up video player.
import { Inter_Tight, Oswald, Fraunces } from 'next/font/google'
import Script from 'next/script'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import SiteBehaviour from '@/components/SiteBehaviour'
import { Close } from '@/components/Icons'
import { getContent } from '@/lib/fetch'
import { LAYOUT_QUERY } from '@/lib/queries'
import { hrefOf } from '@/lib/links'
import { siteMetadata } from '@/lib/metadata'
import '@/styles/site.css'
import '@/styles/theme.css'

// Fonts are downloaded at build time and served from the site itself (faster, no Google request).
const inter = Inter_Tight({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const oswald = Oswald({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-oswald', display: 'swap' })
const fraunces = Fraunces({ subsets: ['latin'], style: ['italic'], axes: ['opsz'], variable: '--font-fraunces', display: 'swap' })

export const generateMetadata = () => siteMetadata()
export const viewport = { themeColor: '#000000' }

// Fade-ins need JavaScript; if it hasn't started within 2.5 s, show everything without them.
// Also resolves data-theme="system" immediately before first paint so there is no flash.
const JS_FLAG =
  "document.documentElement.classList.add('js');" +
  "setTimeout(function(){if(!window.__site)document.documentElement.classList.remove('js')},2500);" +
  "(function(){var r=document.documentElement,m=r.getAttribute('data-theme');" +
  "if(m==='system'){var q=window.matchMedia('(prefers-color-scheme: light)');" +
  "var apply=function(){r.setAttribute('data-resolved-theme',q.matches?'light':'dark')};" +
  "apply();if(q.addEventListener)q.addEventListener('change',apply);else if(q.addListener)q.addListener(apply);}})();"

export default async function SiteLayout({ children }) {
  const { settings: s = {}, books = [] } = (await getContent(LAYOUT_QUERY)) || {}
  const contact = { email: s?.email, whatsapp: s?.whatsapp }
  const a = s?.announcement || {}
  const bar = { show: a.show, tag: a.tag, boldText: a.boldText, text: a.text, label: a.link?.label, href: hrefOf(a.link, contact) }
  const theme = ['light', 'dark', 'system'].includes(s?.siteTheme) ? s.siteTheme : 'dark'
  const resolvedTheme = theme === 'system' ? undefined : theme

  return (
    <html
      lang="en"
      data-theme={theme}
      data-resolved-theme={resolvedTheme}
      className={`${inter.variable} ${oswald.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://cdn.sanity.io" />
      </head>
      <body>
        <Script id="site-init" strategy="beforeInteractive">
          {JS_FLAG}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: s?.siteName || 'Oluwatosin David-Sat',
              url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://tosindavidsat.com.ng').replace(/\/$/, ''),
              image: `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://tosindavidsat.com.ng').replace(/\/$/, '')}/favicon-192x192.png`,
              description: s?.description,
              jobTitle: 'Youth Development Coach, Mentor, Speaker and Author',
            }).replace(/</g, '\\u003c'),
          }}
        />
        <a className="skip" href="#main">Skip to content</a>
        <Header siteName={s?.siteName} bar={bar} books={(books || []).map(({ title, slug, isNew }) => ({ title, slug, isNew }))} />
        <main id="main">{children}</main>
        <Footer settings={s || {}} />
        <dialog className="lightbox" aria-label="Video">
          <button className="lightbox-close" type="button" aria-label="Close video"><Close /></button>
          <video controls playsInline preload="none" />
        </dialog>
        <SiteBehaviour />
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-MF5SVTTW"
          strategy="afterInteractive"
        />
        <Script id="google-tag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
      </body>
    </html>
  )
}
