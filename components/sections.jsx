// Sections used on more than one page.
import Link from 'next/link'
import { Img, Btn, Eyebrow, SmartLink, delay } from './ui'
import { ArrowRight } from './Icons'
import { LAUNCH_EXTRAS } from '@/lib/defaults'

/** The four impact numbers (edited once, in Site settings). */
export function Stats({ stats, className = '', style }) {
  if (!stats?.length) return null
  return (
    <div className={`stats ${className}`.trim()} style={style}>
      {stats.map((s) => (
        <div className="stat" key={s._key || s.number}>
          <b>{s.number}</b>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  )
}

/** "Ready to help a young person thrive?" band near the bottom of a page. */
export function CtaBand({ cta, contact, className = 'section--tight inset', style }) {
  if (!cta?.title) return null
  return (
    <section className={className} style={style}>
      <div className="panel cta-band">
        <div>
          <Eyebrow>{cta.eyebrow}</Eyebrow>
          <h2 className="h2" style={{ marginTop: 16 }}>{cta.title}</h2>
          {cta.text && <p className="lede">{cta.text}</p>}
        </div>
        <div className="actions">
          <Btn link={cta.primary} contact={contact} />
          <Btn link={cta.secondary} contact={contact} className="btn btn--ghost" />
        </div>
      </div>
    </section>
  )
}

// Big words on cards shrink a little when the word is long, so it always fits.
const fitWord = (text) => {
  const longest = Math.max(...String(text || '').split(/\s+/).map((w) => w.length), 1)
  return { '--t': `${Math.min(22, 150 / longest).toFixed(1)}cqi` }
}

/** The text over a video/photo card. */
export function CardText({ kicker, title, sub, subItalic, line, autoSize = true }) {
  return (
    <span className="work-text">
      {kicker && <span className="work-kicker">{kicker}</span>}
      <span className="work-name" style={autoSize ? fitWord(title) : undefined}>{title}</span>
      {(sub || subItalic) && (
        <span className="work-sub">
          {sub}
          {sub && subItalic ? ' ' : ''}
          {subItalic && <em>{subItalic}</em>}
        </span>
      )}
      {line && <span className="work-line">{line}</span>}
    </span>
  )
}

/** A whole card that links somewhere (or just sits there if it has no link). */
export const CardShell = ({ href, children, className = 'work-card' }) =>
  href ? <SmartLink className={className} href={href}>{children}</SmartLink> : <div className={className}>{children}</div>

/** Home page only: who the book is for, what readers learn, why parents choose it, and how to get a copy. */
function LaunchSales({ launch, book }) {
  const learn = launch.learn?.length ? launch.learn : LAUNCH_EXTRAS.learn
  const parentsWhy = launch.parentsWhy || LAUNCH_EXTRAS.parentsWhy
  const buy = book.slug ? `/books?book=${encodeURIComponent(book.slug)}#checkout` : '/books#checkout'
  return (
    <>
      <div className="launch-facts reveal" style={{ '--d': '.26s' }}>
        {launch.chips?.length > 0 && (
          <div>
            <h3>{LAUNCH_EXTRAS.forLabel}</h3>
            <ul className="launch-chips" aria-label="Who it’s for">
              {launch.chips.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        )}
        <div>
          <h3>{LAUNCH_EXTRAS.learnLabel}</h3>
          <ul className="launch-learn">
            {learn.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
        <div>
          <h3>{LAUNCH_EXTRAS.parentsLabel}</h3>
          <p>{parentsWhy}</p>
        </div>
      </div>
      <div className="actions reveal" style={{ '--d': '.32s' }}>
        <SmartLink className="btn btn--sun" href={buy}>
          {LAUNCH_EXTRAS.buyLabel}
          <ArrowRight />
        </SmartLink>
        <SmartLink className="btn btn--ghost" href="/books#order">{launch.orderLabel || 'Order your copy'}</SmartLink>
        <SmartLink className="link-arrow launch-inside" href="/books#inside">
          {launch.insideLabel || 'Inside the book'}
          <ArrowRight />
        </SmartLink>
      </div>
    </>
  )
}

/**
 * The new-book launch: a section on the home page, or the top of the bookshop (hero).
 * All words come from "Book launch" in the editor; the cover comes from the chosen book.
 */
export function Launch({ launch, hero = false, author }) {
  const book = launch?.book
  if (!book) return null
  const Title = hero ? 'h1' : 'h2'
  const reveal = hero ? '' : ' reveal'
  const seal = (launch.sealText || 'NEW RELEASE • OUT NOW').trim().replace(/\s*•\s*$/, '')
  const marquee = launch.marquee?.length ? launch.marquee : [book.title]
  const onPage = (hash) => (hero ? `#${hash}` : `/books#${hash}`)

  return (
    <section className={`launch${hero ? ' launch--hero' : ''}`} id={hero ? undefined : 'new-book'} aria-labelledby="launch-title">
      <div className="launch-card panel" data-tilt-area="">
        <div className="launch-sky" aria-hidden="true" />
        {hero && (
          <svg className="hills" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 150 C 180 110 360 170 560 140 S 920 96 1120 132 S 1360 150 1440 120 V240 H0 Z" fill="#26050d" opacity=".9" />
            <path d="M0 196 C 240 160 420 214 700 186 S 1120 150 1440 186 V240 H0 Z" fill="#120206" />
          </svg>
        )}
        <div className="launch-copy">
          <Eyebrow className={reveal} dot="sun">{hero ? launch.shopEyebrow : launch.eyebrow}</Eyebrow>
          <Title className={`launch-title${reveal}`} id="launch-title" style={hero ? undefined : delay(1)}>
            {launch.titleTop && <span className="launch-the">{launch.titleTop}</span>}
            <span className="launch-main">{launch.titleMain || book.title}</span>
            {launch.titleItalic && <span className="launch-for serif">{launch.titleItalic}</span>}
          </Title>
          {hero && author && <p className="launch-by">by {author}</p>}
          {launch.subtitle && <p className={`launch-sub${reveal}`} style={hero ? undefined : delay(2)}>{launch.subtitle}</p>}
          {launch.text && <p className={`launch-text${reveal}`} style={hero ? undefined : { '--d': '.2s' }}>{launch.text}</p>}
          {hero ? (
            <>
              <div className="actions">
                <SmartLink className="btn btn--sun" href={onPage('order')}>
                  {launch.orderLabel || 'Order your copy'}
                  <ArrowRight />
                </SmartLink>
                <SmartLink className="btn btn--ghost" href={onPage('inside')}>{launch.insideLabel || 'Inside the book'}</SmartLink>
              </div>
              {launch.chips?.length > 0 && (
                <ul className="launch-chips" aria-label="Who it’s for">
                  {launch.chips.map((c) => <li key={c}>{c}</li>)}
                </ul>
              )}
            </>
          ) : (
            <LaunchSales launch={launch} book={book} />
          )}
        </div>
        <div className="launch-art">
          <div className="launch-sun" aria-hidden="true" />
          <div className="launch-float">
            <div className="launch-book" data-tilt="">
              <Img
                image={book.cover}
                className="book-img"
                widths={[480, 800, 1200]}
                sizes={hero ? '(max-width: 900px) 64vw, 520px' : '(max-width: 900px) 64vw, 430px'}
                priority={hero}
              />
            </div>
            <div className="launch-seal" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <defs><path id="sealPath" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" /></defs>
                <text textLength="455" lengthAdjust="spacing">
                  <textPath href="#sealPath" textLength="455" lengthAdjust="spacing">{`${seal} • ${seal} •`}</textPath>
                </text>
              </svg>
              <b>NEW</b>
            </div>
          </div>
        </div>
      </div>
      {!hero && (
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) =>
              marquee.flatMap((phrase, i) => [
                <span key={`${copy}-${i}`} className={i % 2 ? 'o' : undefined}>{phrase}</span>,
                <span key={`${copy}-${i}-s`} className="s">✦</span>,
              ]),
            )}
          </div>
        </div>
      )}
    </section>
  )
}

/** A book on the home page shelf. */
export function ShelfBook({ book, index }) {
  return (
    <li className="reveal" style={delay(index)}>
      <Link className="shelf-item" href={`/books#${book.slug}`}>
        <span className="shelf-cover">
          <Img image={book.cover} className="book-img" alt="" widths={[480, 800]} sizes="(max-width: 900px) 60vw, 22vw" />
          {book.isNew && <span className="new-badge shelf-new">New</span>}
        </span>
        {book.audience && <span className="shelf-for">{book.audience}</span>}
        <span className="shelf-title">{book.title}</span>
        {book.subtitle && <span className="shelf-sub">{book.subtitle}</span>}
      </Link>
    </li>
  )
}
