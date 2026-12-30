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

/** Home page compact launch actions: concise teaser that links straight to /books. */
function LaunchCompact({ launch, book }) {
  const buy = book.slug ? `/books?book=${encodeURIComponent(book.slug)}#checkout` : '/books#checkout'
  return (
    <div className="actions reveal" style={{ '--d': '.2s' }}>
      <SmartLink className="btn btn--sun" href={buy}>
        {LAUNCH_EXTRAS.buyLabel}
        <ArrowRight />
      </SmartLink>
      <SmartLink className="btn btn--ghost" href="/books#inside">
        {launch.insideLabel || 'Explore the book'}
      </SmartLink>
    </div>
  )
}

/**
 * The new-book launch: a concise clickable teaser on the home page redirecting to /books,
 * or the full hero at the top of the bookshop.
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
      <div className={`launch-card panel${hero ? '' : ' launch-card--compact'}`} data-tilt-area="">
        <div className="launch-sky" aria-hidden="true" />
        {hero && (
          <svg className="hills" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 150 C 180 110 360 170 560 140 S 920 96 1120 132 S 1360 150 1440 120 V240 H0 Z" fill="#26050d" opacity=".9" />
            <path d="M0 196 C 240 160 420 214 700 186 S 1120 150 1440 186 V240 H0 Z" fill="#120206" />
          </svg>
        )}
        <div className="launch-copy">
          <Eyebrow className={reveal} dot="sun">{hero ? launch.shopEyebrow : (launch.eyebrow || 'New release')}</Eyebrow>
          <Title className={`launch-title${reveal}`} id="launch-title" style={hero ? undefined : delay(1)}>
            {launch.titleTop && <><span className="launch-the">{launch.titleTop}</span>{' '}</>}
            <span className="launch-main">{launch.titleMain || book.title}</span>
            {launch.titleItalic && <>{' '}<span className="launch-for serif">{launch.titleItalic}</span></>}
          </Title>
          {hero && author && <p className="launch-by">by {author}</p>}
          {launch.subtitle && <p className={`launch-sub${reveal}`} style={hero ? undefined : delay(2)}>{launch.subtitle}</p>}
          {hero && launch.text && <p className="launch-text">{launch.text}</p>}
          {hero ? (
            <>
              <div className="actions">
                <SmartLink className="btn btn--sun" href={onPage('checkout')}>
                  {LAUNCH_EXTRAS.buyLabel}
                  <ArrowRight />
                </SmartLink>
                <SmartLink className="btn btn--ghost" href={onPage('order')}>
                  {launch.orderLabel || 'Request a copy'}
                </SmartLink>
                <SmartLink className="link-arrow launch-inside" href={onPage('inside')}>
                  {launch.insideLabel || 'Inside the book'}
                  <ArrowRight />
                </SmartLink>
              </div>
              {launch.chips?.length > 0 && (
                <ul className="launch-chips" aria-label="Who it’s for">
                  {launch.chips.map((c) => <li key={c}>{c}</li>)}
                </ul>
              )}
            </>
          ) : (
            <LaunchCompact launch={launch} book={book} />
          )}
        </div>
        <div className="launch-art">
          <div className="launch-sun" aria-hidden="true" />
          <div className="launch-float">
            {hero ? (
              <div className="launch-book" data-tilt="">
                <Img
                  image={book.cover}
                  className="book-img"
                  widths={[480, 800, 1200]}
                  sizes="(max-width: 900px) 64vw, 520px"
                  priority
                />
              </div>
            ) : (
              <Link
                href="/books"
                prefetch={false}
                className="launch-book launch-book--btn"
                data-tilt=""
                aria-label={`Explore ${book.title} on the Books page`}
              >
                <Img
                  image={book.cover}
                  className="book-img"
                  widths={[320, 480, 720]}
                  sizes="(max-width: 900px) 60vw, 400px"
                  alt={book.cover?.alt || `${book.title} book cover`}
                />
                <span className="launch-peek">Explore the book →</span>
              </Link>
            )}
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

/** A book on the home page light ecommerce shelf (with sculpted wave stage on the featured book). */
export function ShelfBook({ book, index, featured = false }) {
  const isFree = /^free$/i.test(String(book.price || '').trim())
  const price =
    book.price ||
    (Number(book.hardCopyPrice || book.softCopyPrice || 0) > 0
      ? `₦${Number(book.hardCopyPrice || book.softCopyPrice).toLocaleString('en-NG')}`
      : null)

  if (featured) {
    return (
      <li className="reveal shelf-li--featured" style={delay(index)}>
        <Link className="shelf-item shelf-item--featured" href={`/books#${book.slug}`} prefetch={false}>
          <span className="shelf-wave-stage">
            <span className="shelf-side shelf-side--left">
              {book.isNew && <span className="new-badge shelf-new shelf-new--inline">New</span>}
              {book.audience && <span className="shelf-for">{book.audience}</span>}
              <span className="shelf-stage-title">{book.title}</span>
              {price && <span className="shelf-price">{price}</span>}
            </span>
            <span className="shelf-stage-book">
              <Img
                image={book.cover}
                className="book-img"
                alt={book.cover?.alt || `${book.title} book cover`}
                widths={[240, 400, 600]}
                sizes="(max-width: 900px) 34vw, 220px"
              />
            </span>
            <span className="shelf-side shelf-side--right">
              <span className="shelf-about-kicker">About book</span>
              <span className="shelf-about-text">
                {book.subtitle || 'A practical guide to identity, self-worth & purpose.'}
              </span>
            </span>
            <svg className="shelf-wave" viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,48 C115,8 205,86 320,44 C430,8 515,74 600,30 L600,130 L0,130 Z" fill="rgba(106,43,176,.18)" />
              <path d="M0,64 C130,22 220,98 335,54 C445,14 525,84 600,46 L600,130 L0,130 Z" fill="#ffffff" />
            </svg>
          </span>
          <span className="shelf-meta shelf-meta--featured">
            {book.description && <span className="shelf-sub">{book.description}</span>}
            <span className="shelf-cta">{isFree ? 'Get free copy' : 'Get now'} <ArrowRight /></span>
          </span>
        </Link>
      </li>
    )
  }

  return (
    <li className="reveal" style={delay(index, 0.1)}>
      <Link className="shelf-item shelf-item--row" href={`/books#${book.slug}`} prefetch={false}>
        <span className="shelf-cover">
          <Img
            image={book.cover}
            className="book-img"
            alt={book.cover?.alt || `${book.title} book cover`}
            widths={[240, 400, 560]}
            sizes="(max-width: 900px) 40vw, 15vw"
          />
          {book.isNew && <span className="new-badge shelf-new">New</span>}
          {isFree && !book.isNew && <span className="new-badge shelf-new" style={{ background: 'var(--plum-800)' }}>Free</span>}
          <svg className="shelf-mini-wave" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,18 C75,0 135,36 215,14 C255,4 280,14 300,20 L300,44 L0,44 Z" fill="rgba(106,43,176,.14)" />
            <path d="M0,26 C80,8 145,42 225,20 C262,10 284,18 300,24 L300,44 L0,44 Z" fill="#ffffff" />
          </svg>
        </span>
        <span className="shelf-meta">
          {book.audience && <span className="shelf-for">{book.audience}</span>}
          <span className="shelf-title">{book.title}</span>
          {book.subtitle && <span className="shelf-sub shelf-sub--hide-sm">{book.subtitle}</span>}
          {price && <span className="shelf-price" style={isFree ? { color: 'var(--plum-600)' } : undefined}>{price}</span>}
          <span className="shelf-cta">{isFree ? 'Get free copy' : 'Get now'} <ArrowRight /></span>
        </span>
      </Link>
    </li>
  )
}
