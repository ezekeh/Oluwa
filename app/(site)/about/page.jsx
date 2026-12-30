// About page. Pop-out cutout hero, concise 2-column visual story, full-bleed quote, beliefs & CTA.
import { getContent } from '@/lib/fetch'
import { ABOUT_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Btn, Eyebrow, delay } from '@/components/ui'
import { CtaBand } from '@/components/sections'
import TestimonialShowcase from '@/components/TestimonialShowcase'
import PureAndSaneImpact from '@/components/PureAndSaneImpact'
import { ArrowDown } from '@/components/Icons'
import '@/styles/about.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('aboutPage')

const ROMAN = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.']
const CLD = 'https://res.cloudinary.com/dytz7qmuv/image/upload'
const cldUrl = (path, width = 960, transforms = 'c_fill,g_auto,ar_4:3') =>
  `${CLD}/${transforms},w_${width},f_auto,q_auto/${path}`
const cldSet = (path, widths = [640, 960, 1200], transforms = 'c_fill,g_auto,ar_4:3') =>
  widths.map((w) => `${cldUrl(path, w, transforms)} ${w}w`).join(', ')

const QUOTE_BG_ID = 'v1797040160/Gemini_Generated_Image_4_gmbdrl.jpg'
const QUOTE_BG_LANDSCAPE = `${CLD}/c_fill,g_auto,w_1800,h_1050,f_auto,q_auto/${QUOTE_BG_ID}`
const QUOTE_BG_PORTRAIT = `${CLD}/c_fill,g_auto,w_900,h_1450,f_auto,q_auto/${QUOTE_BG_ID}`
const QUOTE_AVATAR = `${CLD}/c_thumb,g_face,z_0.85,w_120,h_120,f_auto,q_auto/v1798570553/Gemini_Generated_Image_0138dfb3e628b5cb_ktzpnt.jpg`

const GALLERY_PHOTOS = [
  {
    id: 'v1798575095/photo_4_2026-12-29_21-09-12_x3yxrp.jpg',
    alt: 'Oluwatosin David-Sat presenting empowerment equipment at Purpose Conference',
    pos: '55% 22%',
  },
  {
    id: 'v1798575092/photo_2_2026-12-29_21-09-12_anbz7a.jpg',
    alt: 'Oluwatosin David-Sat at Purpose Conference',
    pos: '50% 20%',
  },
  {
    id: 'v1798575346/photo_1_2026-12-29_21-10-58_ywkbr1.jpg',
    alt: 'Oluwatosin David-Sat speaking and mentoring teenagers',
    pos: '50% 20%',
  },
  {
    id: 'v1798575343/photo_10_2026-12-29_21-09-12_dgg69c.jpg',
    alt: 'Oluwatosin David-Sat encouraging a young woman on stage',
    pos: '46% 24%',
  },
  {
    id: 'v1798575340/photo_9_2026-12-29_21-09-12_ayxdnw.jpg',
    alt: 'Oluwatosin David-Sat engaging students and families',
    pos: '50% 20%',
  },
]

const STORY_ROWS = [
  {
    id: 'experience',
    num: '01',
    kicker: 'The start of a bigger story',
    title: 'From the science lab to the heart of the classroom',
    paragraphs: [
      'After earning a distinction in Biochemistry from The Federal Polytechnic, Bida, and beginning as a drug analyst, Oluwatosin spent nearly a decade in secondary schools as a Chemistry teacher, counsellor, WAEC examiner, and Vice Principal (Admin).',
      'Behind the grades, she saw bright teenagers losing themselves to peer pressure and low self-esteem—and knew they needed a safe space to discover who they are before the world defines them.',
    ],
    img: 'v1798569737/WhatsApp_Image_2026-12-26_at_12.16.23_PM_nta5ob.jpg',
    alt: 'Oluwatosin David-Sat speaking to secondary school students',
    pos: '50% 15%',
  },
  {
    num: '02',
    kicker: 'The secret to living is giving',
    title: 'Turning classroom conversations into a movement',
    paragraphs: [
      'What started as mentoring students after class grew into a clear calling. Equipped with training in Adverse Childhood Experiences (ACEs) and 21st-century assessment, she founded Pure & Sane Impact Foundation in January 2023.',
      'Through school outreaches, parent communication trainings, Gist Time with Aunty Tosin, and the annual Purpose Conference, she builds honest spaces where teens ages 9–19 grow in self-worth and parents learn to guide them with trust.',
    ],
    img: QUOTE_BG_ID,
    alt: 'Oluwatosin David-Sat engaging students during a school outreach',
    pos: '52% 28%',
  },
  {
    num: '03',
    kicker: 'A life dedicated to a greater purpose',
    title: 'Seeing godly children everywhere',
    paragraphs: [
      'Today, her work bridges home, school, and faith through 2-day Identity Trainings, practical parenting tools, and gatherings across Nigeria and online—anchored in one unwavering declaration: “I see godly children everywhere.”',
      'She continues to dedicate her life to raising young leaders who stand firm in their values and walk boldly in purpose.',
    ],
    img: 'v1798569740/WhatsApp_Image_2026-12-28_at_12.27.22_PM_yi4hpl.jpg',
    alt: 'Oluwatosin David-Sat celebrating a student at Purpose Conference',
    pos: '50% 18%',
  },
]

function VisualStory() {
  return (
    <section className="about-story" id="story" aria-labelledby="story-lead-title">
      <div className="about-story-lead reveal">
        <p className="eyebrow">Her Story</p>
        <h2 className="about-story-statement" id="story-lead-title">
          Driven by a profound sense of assignment, Oluwatosin David-Sat is raising a generation of purposeful,
          confident, and godly teenagers.
        </h2>
      </div>

      <div className="about-story-list">
        {STORY_ROWS.map((row, i) => (
          <article
            key={row.num}
            id={row.id}
            className={`story-row${i % 2 === 1 ? ' story-row--flip' : ''}`}
          >
            <figure className="story-media reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cldUrl(row.img, 960)}
                srcSet={cldSet(row.img)}
                sizes="(max-width: 900px) 94vw, 48vw"
                width={960}
                height={720}
                loading="lazy"
                decoding="async"
                alt={row.alt}
                style={{ objectPosition: row.pos }}
              />
            </figure>

            <div className="story-copy reveal" style={{ '--d': '.08s' }}>
              <p className="story-kicker">
                <span>{row.num}</span>
                {row.kicker}
              </p>
              <h3 className="story-title">{row.title}</h3>
              {row.paragraphs.map((p, idx) => (
                <p className="story-text" key={idx}>{p}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function FullscreenQuote() {
  return (
    <section className="about-quote-band" aria-label="Guiding quote">
      <picture className="about-quote-bg" aria-hidden="true">
        <source media="(max-width: 768px)" srcSet={QUOTE_BG_PORTRAIT} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={QUOTE_BG_LANDSCAPE} width={1800} height={1050} alt="" loading="lazy" decoding="async" />
      </picture>
      <div className="about-quote-scrim" aria-hidden="true" />
      <figure className="about-quote-inner reveal">
        <blockquote>
          “I decided that I was going to find a way, somehow, someday, to help teenagers discover who they are and raise
          godly children everywhere.”
        </blockquote>
        <figcaption className="about-quote-sig">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="about-quote-logo"
            src={QUOTE_AVATAR}
            width={40}
            height={40}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <span>Oluwatosin David-Sat</span>
        </figcaption>
      </figure>
    </section>
  )
}

function TodayGallery() {
  const renderCard = (photo, key, hidden = false) => (
    <li className="about-gallery-item" key={key} aria-hidden={hidden || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cldUrl(photo.id, 720, 'c_fill,g_face:center,ar_3:4')}
        srcSet={cldSet(photo.id, [420, 640, 840], 'c_fill,g_face:center,ar_3:4')}
        sizes="(max-width: 600px) 66vw, 24vw"
        width={600}
        height={800}
        loading="lazy"
        decoding="async"
        alt={hidden ? '' : photo.alt}
        style={{ objectPosition: photo.pos }}
      />
    </li>
  )

  return (
    <section className="about-today" aria-labelledby="about-today-title">
      <div className="about-today-copy reveal">
        <h2 className="about-today-statement" id="about-today-title">
          Today, she is a published author, a trusted voice for teenagers and parents, and has transformed hundreds of
          young lives through her mentorship programs, school outreaches, and annual Purpose Conference.
        </h2>
      </div>

      <div className="about-gallery" aria-label="Moments from Oluwatosin David-Sat’s work">
        <ul className="about-gallery-track">
          {GALLERY_PHOTOS.map((p, i) => renderCard(p, `a-${i}`))}
          {GALLERY_PHOTOS.map((p, i) => renderCard(p, `b-${i}`, true))}
        </ul>
      </div>
    </section>
  )
}

export default async function AboutPage() {
  const { page = {}, settings = {}, testimonials = [] } = await getContent(ABOUT_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const { hero = {}, beliefs = {} } = page

  return (
    <>
      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-hero-grid">
          <div className="about-hero-copy">
            <div className="about-hero-head">
              <Eyebrow>{hero.eyebrow || 'About Oluwatosin'}</Eyebrow>
              <h1 className="about-hero-title" id="about-hero-title">
                {hero.title || 'Helping teenagers know who they are'}
              </h1>
            </div>

            <div className="about-hero-body">
              {hero.text && <p className="lede">{hero.text}</p>}
              <div className="actions">
                <Btn link={hero.primary} contact={contact} arrow={<ArrowDown />} />
                <Btn link={hero.secondary} contact={contact} className="btn btn--ghost" />
              </div>
            </div>
          </div>

          <div className="about-hero-stage">
            <div className="about-stage-card" aria-hidden="true" />
            <div className="about-stage-cutout">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/oluwatosin-about-cutout.webp"
                width={745}
                height={1055}
                fetchPriority="high"
                decoding="async"
                alt="Portrait of Oluwatosin David-Sat"
              />
            </div>
          </div>
        </div>
      </section>

      <VisualStory />

      <FullscreenQuote />

      <TodayGallery />

      <PureAndSaneImpact stats={settings.stats} id="impact" />

      <TestimonialShowcase testimonials={testimonials} variant="dark" showShare />

      {beliefs.items?.length > 0 && (
        <section className="section" id="beliefs" aria-labelledby="beliefs-title">
          <div className="section-head">
            <div>
              <Eyebrow>{beliefs.eyebrow}</Eyebrow>
              <h2 className="h2" id="beliefs-title">{beliefs.title}</h2>
            </div>
          </div>
          <ul className="beliefs">
            {beliefs.items.map((b, i) => (
              <li key={b._key} className="belief reveal" style={delay(i)}>
                <p className="belief-num">{ROMAN[i] || `${i + 1}.`}</p>
                <h3>{b.title}</h3>
                {b.text && <p>{b.text}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaBand cta={page.cta} contact={contact} className="inset" style={{ paddingBottom: 'clamp(44px, 7vh, 96px)' }} />
    </>
  )
}
