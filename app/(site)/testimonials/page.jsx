import { getContent } from '@/lib/fetch'
import { TESTIMONIALS_PAGE_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { mailto, whatsappLink } from '@/lib/links'
import { Eyebrow } from '@/components/ui'
import TestimonialForm from '@/components/TestimonialForm'
import TestimonialWall from '@/components/TestimonialWall'
import '@/styles/testimonials.css'

export const revalidate = 60

export const generateMetadata = () =>
  siteMetadata('testimonialsPage', {
    title: 'Testimonials · Share your story | Oluwatosin David-Sat',
    description:
      'Read stories from parents, teenagers, and schools — or share how Oluwatosin David-Sat’s mentorship, talks, books, or Purpose Conference made a difference for you.',
  })

export default async function TestimonialsPage() {
  const { settings = {}, testimonials = [] } = (await getContent(TESTIMONIALS_PAGE_QUERY)) || {}
  const contact = { email: settings.email, whatsapp: settings.whatsapp }

  return (
    <div className="tpage">
      <section className="tpage-hero" id="share" aria-labelledby="tpage-title">
        <div className="tpage-intro">
          <Eyebrow dot>The story wall</Eyebrow>
          <h1 className="tpage-title" id="tpage-title">
            Has this work <em>changed</em> something for you?
          </h1>
          <p className="tpage-lede">
            A talk at your school, a year in the mentorship, a moment at Purpose Conference or a page in one of the books.
            Your story could be what helps another parent, teen or school take the first step.
          </p>
          <ul className="tpage-promises">
            <li>
              <span><b>About 3 minutes.</b> Three short steps, no account needed.</span>
            </li>
            <li>
              <span><b>Your call.</b> Choose how your name appears, or stay anonymous.</span>
            </li>
            <li>
              <span><b>Always with permission.</b> Nothing goes live until we review and approve it.</span>
            </li>
          </ul>
          {testimonials.length > 0 && (
            <a className="tpage-jump" href="#stories">
              Read {testimonials.length} {testimonials.length === 1 ? 'story' : 'stories'} below ↓
            </a>
          )}
        </div>

        <div>
          <TestimonialForm contact={contact} />
          {(contact.whatsapp || contact.email) && (
            <p className="tpage-alt">
              Prefer to talk instead?{' '}
              {contact.whatsapp && (
                <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              )}
              {contact.whatsapp && contact.email ? ' or ' : ''}
              {contact.email && <a href={mailto(contact.email, 'My testimonial')}>email</a>} us.
            </p>
          )}
        </div>
      </section>

      <TestimonialWall testimonials={testimonials} />
    </div>
  )
}
