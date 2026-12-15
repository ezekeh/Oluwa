// Contact page. Words come from "Contact page" in the editor; messages are saved under
// "Form submissions → Contact messages".
import { getContent } from '@/lib/fetch'
import { CONTACT_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { mailto, whatsappLink } from '@/lib/links'
import { Eyebrow } from '@/components/ui'
import { Mail, PickIcon, WhatsApp, SOCIAL_ICONS } from '@/components/Icons'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/contact.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('contactPage')

const SOCIAL_NAMES = { instagram: 'Instagram', facebook: 'Facebook', x: 'X', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn' }

export default async function ContactPage() {
  const { page = {}, settings: s = {} } = await getContent(CONTACT_QUERY)
  const contact = { email: s.email, whatsapp: s.whatsapp }
  const subjects = page.subjects?.length ? page.subjects : ['A general question']

  return (
    <section className="section contact" aria-labelledby="contact-title">
      <div className="contact-wrap">
        <div>
          <Eyebrow>{page.eyebrow}</Eyebrow>
          <h1 className="h2" id="contact-title">{page.title}</h1>
          {page.text && <p className="lede">{page.text}</p>}
          <ul className="contact-list">
            {s.whatsapp && (
              <li>
                <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener"><WhatsApp /> {s.phone || `+${s.whatsapp}`}</a>
              </li>
            )}
            {s.email && (
              <li>
                <a href={mailto(s.email)}><Mail /> {s.email}</a>
              </li>
            )}
            {s.location && (
              <li>
                <span><PickIcon name="pin" width={1.8} /> {s.location}</span>
              </li>
            )}
          </ul>
          <div className="socials contact-socials">
            {Object.keys(SOCIAL_NAMES).map((k) =>
              s.socials?.[k] ? (
                <a key={k} href={s.socials[k]} target="_blank" rel="noopener" aria-label={SOCIAL_NAMES[k]}>
                  {SOCIAL_ICONS[k]}
                </a>
              ) : null,
            )}
          </div>
        </div>
        <div className="form-card contact-card" id="form">
          {page.formTitle && <h2 className="h3">{page.formTitle}</h2>}
          <FormShell kind="contactMessage" submitLabel="Send message" contact={contact}>
            <ContactFields />
            <Field name="subject" label="What’s it about?" options={subjects} />
            <Field name="message" label="Your message" type="textarea" full required />
            <Consent />
          </FormShell>
        </div>
      </div>
    </section>
  )
}
