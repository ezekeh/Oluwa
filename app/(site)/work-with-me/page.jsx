import Link from 'next/link'
import { siteMetadata } from '@/lib/metadata'
import { getContent } from '@/lib/fetch'
import { LAYOUT_QUERY } from '@/lib/queries'
import { Eyebrow } from '@/components/ui'
import { CtaBand } from '@/components/sections'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('workWithMePage')

const CORE_PILLARS = [
  {
    tag: '01 · Educational Products',
    title: 'Books & learning resources',
    body: 'Practical books and daily growth tools for teenagers, parents, and schools — available for individual purchase, gift orders, and bulk school sponsorship.',
    href: '/books',
    cta: 'Explore books & resources',
  },
  {
    tag: '02 · Mentorship',
    title: '365-day teen mentorship & parent coaching',
    body: 'A structured year-long mentorship programme guiding teenagers in identity, confidence, and wise choices, alongside dedicated counselling for parents.',
    href: '/coaching',
    cta: 'Explore mentorship',
  },
  {
    tag: '03 · Speaking Engagements',
    title: 'Keynotes, assemblies & parent workshops',
    body: 'Faith-rooted, practical talks for secondary schools, churches, youth conferences, and organisations.',
    href: '/speaking',
    cta: 'Book Oluwatosin to speak',
  },
]

const MORE_OPTIONS = [
  { title: 'Partner / sponsor Purpose Conference', body: 'Sponsor a student, support an edition, or bring your youth group to our annual youth gathering.', href: '/partnership#conference', cta: 'Partner with conference' },
  { title: 'Support Pure & Sane Impact Foundation', body: 'Help take purpose education and empowerment into more secondary schools across Nigeria.', href: '/impact', cta: 'See the impact' },
  { title: 'Media & press', body: 'Book an interview, podcast, TV/radio feature, or panel collaboration.', href: '/media#enquiries', cta: 'Media enquiries' },
]

export default async function WorkWithMePage() {
  const { settings = {} } = await getContent(LAYOUT_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  return (
    <>
      <section className="page-hero" aria-labelledby="work-title">
        <div className="page-hero-card page-hero-card--compact">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fm=webp&fit=crop&w=1440&h=810&q=75"
            srcSet="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fm=webp&fit=crop&w=768&h=432&q=75 768w, https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fm=webp&fit=crop&w=1200&h=675&q=75 1200w, https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fm=webp&fit=crop&w=1600&h=900&q=75 1600w"
            sizes="100vw"
            width={1600}
            height={900}
            alt="Speaking engagement stage representing mentorship, speaking, and educational products"
            className="page-hero-media"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: '50% 42%' }}
          />
          <div className="page-hero-shade" aria-hidden="true" />
          <Eyebrow dot>Work with me</Eyebrow>
          <h1 className="display" id="work-title">Three core ways we build purposeful young people together</h1>
          <p className="lede">Choose educational products, structured mentorship, or a live speaking engagement — or partner with the foundation.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="core-pillars-title">
        <div className="section-head">
          <div>
            <Eyebrow>Core offerings</Eyebrow>
            <h2 className="h2" id="core-pillars-title">Choose where to begin</h2>
          </div>
        </div>
        <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 'var(--gutter)' }}>
          {CORE_PILLARS.map((opt) => (
            <li key={opt.title}>
              <Link href={opt.href} className="panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 32, textDecoration: 'none', color: 'inherit', background: 'var(--card)', border: '1px solid var(--line)' }}>
                <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--lilac)' }}>{opt.tag}</p>
                <h3 style={{ marginTop: 14, fontSize: 26, lineHeight: 1.15, letterSpacing: '-.025em' }}>{opt.title}</h3>
                <p style={{ marginTop: 12, color: 'var(--muted)', lineHeight: 1.65, flex: 1 }}>{opt.body}</p>
                <span className="btn" style={{ marginTop: 24, alignSelf: 'flex-start' }}>{opt.cta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="more-ways-title">
        <div className="section-head">
          <div>
            <Eyebrow>More ways to connect</Eyebrow>
            <h2 className="h2" id="more-ways-title">Partnerships, outreach &amp; press</h2>
          </div>
        </div>
        <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 'var(--gutter)' }}>
          {MORE_OPTIONS.map((opt) => (
            <li key={opt.title}>
              <Link href={opt.href} className="panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 28, textDecoration: 'none', color: 'inherit', background: 'var(--card)', border: '1px solid var(--line)' }}>
                <h3 style={{ fontSize: 22, lineHeight: 1.2, letterSpacing: '-.02em' }}>{opt.title}</h3>
                <p style={{ marginTop: 12, color: 'var(--muted)', lineHeight: 1.65, flex: 1 }}>{opt.body}</p>
                <span className="btn btn--ghost" style={{ marginTop: 20, alignSelf: 'flex-start' }}>{opt.cta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand cta={{ eyebrow: 'Not sure yet?', title: 'Tell us what you have in mind', text: 'Every partnership starts with a conversation. Reach out and we’ll figure out the best fit.', primary: { label: 'Start a conversation', to: '/contact' }, secondary: { label: 'See partnerships', to: '/partnership' } }} contact={contact} />
    </>
  )
}
