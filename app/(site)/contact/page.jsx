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
    <>
      <section className="page-hero" aria-labelledby="contact-title">
        <div className="page-hero-card page-hero-card--compact">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1516387938699-a93567ec168e?auto=format&fm=webp&fit=crop&w=1440&h=810&q=75"
            srcSet="https://images.unsplash.com/photo-1516387938699-a93567ec168e?auto=format&fm=webp&fit=crop&w=768&h=432&q=75 768w, https://images.unsplash.com/photo-1516387938699-a93567ec168e?auto=format&fm=webp&fit=crop&w=1200&h=675&q=75 1200w, https://images.unsplash.com/photo-1516387938699-a93567ec168e?auto=format&fm=webp&fit=crop&w=1600&h=900&q=75 1600w"
            sizes="100vw"
            width={1600}
            height={900}
            alt="Warm workspace for starting a conversation with Oluwatosin David-Sat"
            className="page-hero-media"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: '50% 50%' }}
          />
          <div className="page-hero-shade" aria-hidden="true" />
          <Eyebrow dot>{page.eyebrow || 'Contact'}</Eyebrow>
          <h1 className="display" id="contact-title">{page.title || 'Let’s start a conversation'}</h1>
          {page.text && <p className="lede">{page.text}</p>}
        </div>
      </section>

      <section className="section contact" aria-label="Contact details and message form">
        <div className="contact-wrap">
          <div>
            <Eyebrow>Reach us directly</Eyebrow>
            <h2 className="h2">We’d love to hear from you</h2>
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
    </>
  )
}
