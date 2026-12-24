// About page. Words and pictures come from "About page" in the editor.
import { Fragment } from 'react'
import { getContent } from '@/lib/fetch'
import { ABOUT_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { ABOUT_EXPERIENCE } from '@/lib/defaults'
import { Btn, Eyebrow, Img, RichText, delay } from '@/components/ui'
import { Stats, CtaBand } from '@/components/sections'
import { ArrowDown, PickIcon } from '@/components/Icons'
import '@/styles/about.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('aboutPage')

const pad = (n) => String(n).padStart(2, '0')
const ROMAN = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.']

function Story({ story = {} }) {
  const chapters = story.chapters || []
  if (!chapters.length) return null
  const { quote, photo } = story
  return (
    <section className="section section--paper" id="story" aria-labelledby="story-title" style={{ marginTop: 'var(--gutter)' }}>
      <div className="story">
        <aside className="story-side">
          <Eyebrow>{story.eyebrow}</Eyebrow>
          <h2 className="h2" id="story-title">{story.title}</h2>
          {story.intro && <p>{story.intro}</p>}
          <ol className="chapters" aria-label="Chapters">
            {chapters.map((c, i) => (
              <li key={c._key}><a href={`#ch-${i + 1}`}><span>{pad(i + 1)}</span>{c.title}</a></li>
            ))}
          </ol>
        </aside>

        <div className="story-body">
          {chapters.map((c, i) => (
            <Fragment key={c._key}>
              <article className="chapter" id={`ch-${i + 1}`}>
                <p className="chapter-num">{pad(i + 1)}</p>
                <h3>{c.title}</h3>
                <div className="prose"><RichText value={c.body} /></div>
                {i === chapters.length - 1 && story.signoff && <p className="signoff">{story.signoff}</p>}
              </article>

              {quote?.text && quote.afterChapter === i + 1 && (
                <figure className="pull">
                  <blockquote>“{quote.text.replace(/^[“"]|[”"]$/g, '')}”</blockquote>
                  {quote.by && <figcaption>{quote.by}</figcaption>}
                </figure>
              )}

              {photo?.image?.asset && photo.afterChapter === i + 1 && (
                <figure className="story-figure">
                  <Img image={photo.image} aspect={16 / 9} widths={[720, 1080, 1440]} sizes="(max-width: 900px) 92vw, 720px" />
                  {photo.caption && <figcaption>{photo.caption}</figcaption>}
                </figure>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Her professional journey at a glance: roles, coaching, speaking, foundation, books, approach. */
function Experience({ experience = {} }) {
  const items = experience.items?.length ? experience.items : ABOUT_EXPERIENCE.items
  return (
    <section className="section section--tight" id="experience" aria-labelledby="experience-title">
      <div className="section-head">
        <div>
          <Eyebrow>{experience.eyebrow || ABOUT_EXPERIENCE.eyebrow}</Eyebrow>
          <h2 className="h2" id="experience-title">{experience.title || ABOUT_EXPERIENCE.title}</h2>
        </div>
      </div>
      <ul className="expertise">
        {items.map((item, i) => (
          <li key={item._key || i} className="belief reveal" style={delay(i, 0.06)}>
            <PickIcon name={item.icon} />
            <h3>{item.title}</h3>
            {item.text && <p>{item.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function AboutPage() {
  const { page = {}, settings = {} } = await getContent(ABOUT_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const { hero = {}, journey = {}, beliefs = {}, impact = {} } = page

  return (
    <>
      <section className="page-hero" aria-label={hero.eyebrow || 'About'}>
        <div className="split-hero-card">
          <div className="split-hero-copy">
            <Eyebrow>{hero.eyebrow}</Eyebrow>
            <h1 className="display">{hero.title}</h1>
            {hero.text && <p className="lede">{hero.text}</p>}
            <div className="actions">
              <Btn link={hero.primary} contact={contact} arrow={<ArrowDown />} />
              <Btn link={hero.secondary} contact={contact} className="btn btn--ghost" />
            </div>
          </div>
          <div className="split-hero-photo">
            <Img image={hero.image} widths={[600, 900, 1200]} sizes="(max-width: 900px) 100vw, 46vw" priority />
          </div>
        </div>
      </section>

      {page.facts?.length > 0 && (
        <ul className="facts" aria-label="Quick facts">
          {page.facts.map((f) => (
            <li key={f._key}><PickIcon name={f.icon} />{f.text}</li>
          ))}
        </ul>
      )}

      <Experience experience={page.experience} />

      <Story story={page.story} />

      {journey.items?.length > 0 && (
        <section className="section" id="journey" aria-labelledby="journey-title">
          <div className="section-head">
            <div>
              <Eyebrow>{journey.eyebrow}</Eyebrow>
              <h2 className="h2" id="journey-title">{journey.title}</h2>
            </div>
          </div>
          <ol className="journey reveal">
            {journey.items.map((m) => (
              <li key={m._key} className={m.highlight ? 'is-now' : undefined}>
                <p className="when">{m.label && <small>{m.label}</small>}{m.title}</p>
                {m.text && <p>{m.text}</p>}
                <Btn link={m.link} contact={contact} className="link-arrow" arrow />
              </li>
            ))}
          </ol>
        </section>
      )}

      {beliefs.items?.length > 0 && (
        <section className="section" id="beliefs" aria-labelledby="beliefs-title" style={{ paddingTop: 0 }}>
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

      <section className="section" id="impact" aria-labelledby="impact-title" style={{ paddingTop: 0 }}>
        <div className="found">
          {impact.image?.asset && (
            <figure className="found-photo reveal">
              <Img image={impact.image} aspect={4 / 5} widths={[600, 900, 1200]} sizes="(max-width: 900px) 92vw, 44vw" />
            </figure>
          )}
          <div id="partner">
            <Eyebrow className="reveal">{impact.eyebrow}</Eyebrow>
            <h2 className="h2 reveal" id="impact-title" style={{ '--d': '.06s' }}>{impact.title}</h2>
            <div className="prose reveal" style={{ '--d': '.12s' }}><RichText value={impact.body} /></div>
            <div className="actions reveal" style={{ '--d': '.18s' }}>
              <Btn link={impact.primary} contact={contact} />
              <Btn link={impact.secondary} contact={contact} className="btn btn--ghost" />
            </div>
          </div>
        </div>
        <Stats stats={settings.stats} className="found-stats reveal" />
      </section>

      <CtaBand cta={page.cta} contact={contact} className="inset" style={{ paddingBottom: 'clamp(44px, 7vh, 96px)' }} />
    </>
  )
}
