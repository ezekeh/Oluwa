// Privacy Policy. Every word comes from "Privacy page" in the editor.
import { getContent } from '@/lib/fetch'
import { PRIVACY_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { RichText } from '@/components/ui'
import '@/styles/privacy.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('privacyPage')

const longDate = (d) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : null

export default async function PrivacyPage() {
  const { page = {} } = await getContent(PRIVACY_QUERY)
  const updated = longDate(page.updated)

  return (
    <article className="section legal" aria-labelledby="privacy-title">
      <p className="eyebrow">Privacy</p>
      <h1 className="h2" id="privacy-title">{page.title}</h1>
      {updated && <p className="legal-date">Last updated {updated}</p>}
      {page.intro && <p className="lede">{page.intro}</p>}
      {(page.sections || []).map((sec) => (
        <section key={sec._key} className="legal-section">
          <h2 className="h3">{sec.heading}</h2>
          <RichText value={sec.body} />
        </section>
      ))}
    </article>
  )
}
