// Shop Books page: light 2-column ecommerce book display first (new book in col 1,
// remaining two sharing col 2), followed by summarised guide, checkout, order & bulk sections.
import { getContent } from '@/lib/fetch'
import { BOOKS_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { mailto, whatsappLink } from '@/lib/links'
import { BOOKS_PARENTS, LAUNCH_EXTRAS } from '@/lib/defaults'
import { priceToNumber } from '@/lib/payments/pricing'
import { Btn, Eyebrow, Img, SmartLink, delay } from '@/components/ui'
import { ArrowRight } from '@/components/Icons'
import { FormShell, Field, Consent } from '@/components/Forms'
import { BookCheckout } from '@/components/BookCheckout'
import '@/styles/books.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('booksPage')

const FALLBACK_AUDIENCES = [
  { _key: 'teens', title: 'Teenagers (12–19)', text: 'Navigating identity, peer pressure, self-esteem, and wise choices.' },
  { _key: 'parents', title: 'Parents & guardians', text: 'Starting honest, trusting conversations about purpose at home.' },
  { _key: 'schools', title: 'Schools & youth leaders', text: 'Equipping students with timeless character and values.' },
]

const ECOSYSTEM_STEPS = [
  { num: '01', title: 'Read the Book', text: 'Start with The Building Blocks for Teens.', href: '#shop', cta: 'Shop books' },
  { num: '02', title: 'Track Daily Habits', text: 'Apply it with The Focus Tracker & phone guide.', href: '#shop', cta: 'See guides' },
  { num: '03', title: '365-Day Mentorship', text: 'Go deeper with structured year-long coaching.', href: '/coaching#mentorship', cta: 'Explore mentorship' },
  { num: '04', title: 'Live Conferences', text: 'Join Purpose Conference & school outreaches.', href: '/purpose-conference', cta: 'See events' },
]

function isFreeBook(book) {
  const main = priceToNumber(book.price)
  const soft = priceToNumber(book.softCopyPrice)
  const hard = priceToNumber(book.hardCopyPrice)
  return main === 0 || (main === null && soft === 0 && (hard === 0 || hard === null))
}

function formatPrice(book) {
  if (isFreeBook(book)) return 'Free'
  if (book.price) return book.price
  const raw = book.hardCopyPrice || book.softCopyPrice
  const n = priceToNumber(raw)
  return n && n > 0 ? `₦${n.toLocaleString('en-NG')}` : null
}

function FeaturedBookCard({ book, whatsapp }) {
  const free = isFreeBook(book)
  const order = whatsappLink(whatsapp, `Hello Oluwatosin, I’d like to get ${book.title}.`)
  const price = formatPrice(book)
  const actionHref = `/books?book=${encodeURIComponent(book.slug)}${free ? '&format=soft' : ''}#checkout`
  return (
    <article className="ecom-card ecom-card--featured reveal" id={book.slug}>
      <div className="ecom-stage">
        <div className="ecom-side ecom-side--left">
          {book.isNew && <span className="ecom-badge ecom-badge--inline">New</span>}
          {book.audience && <p className="ecom-for">{book.audience}</p>}
          <h2 className="ecom-stage-title">{book.title}</h2>
          {price && (
            <p className={`ecom-price${free ? ' ecom-price--free' : ''}`}>
              {price}
            </p>
          )}
        </div>

        <div className="ecom-stage-book">
          <Img
            image={book.cover}
            className="book-img"
            alt={`Cover of ${book.title}`}
            widths={[480, 800, 1100]}
            sizes="(max-width: 960px) 44vw, 260px"
            priority
          />
        </div>

        <div className="ecom-side ecom-side--right">
          <p className="ecom-about-label">About book</p>
          <p className="ecom-about-summary">
            {book.subtitle || 'A practical, faith-rooted guide to identity, self-worth & purpose.'}
          </p>
          {!free && book.softCopyPrice && book.softCopyPrice !== book.price && (
            <p className="ecom-soft-pill">Soft copy {book.softCopyPrice}</p>
          )}
        </div>

        <svg className="ecom-wave" viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="bookWaveBack" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6a2bb0" stopOpacity=".24" />
              <stop offset="52%" stopColor="#b3243a" stopOpacity=".22" />
              <stop offset="100%" stopColor="#ff7a45" stopOpacity=".2" />
            </linearGradient>
          </defs>
          <path
            d="M0,48 C115,8 205,86 320,44 C430,8 515,74 600,30 L600,130 L0,130 Z"
            fill="url(#bookWaveBack)"
          />
          <path
            d="M0,64 C130,22 220,98 335,54 C445,14 525,84 600,46 L600,130 L0,130 Z"
            fill="#ffffff"
          />
        </svg>
      </div>

      <div className="ecom-body ecom-body--featured">
        {book.description && <p className="ecom-desc">{book.description}</p>}
        <div className="ecom-actions">
          {book.available !== false && (
            <a className="btn btn--dark" href={actionHref}>
              {free ? 'Get free copy' : 'Get now'} <ArrowRight />
            </a>
          )}
          {whatsapp && (
            <a className="btn btn--outline-dark" href={order} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
        </div>
        <a className="ecom-more" href="#inside">
          About this book &amp; what readers learn ↓
        </a>
      </div>
    </article>
  )
}

function CompactBookCard({ book, whatsapp, index }) {
  const free = isFreeBook(book)
  const order = whatsappLink(whatsapp, `Hello Oluwatosin, I’d like to get ${book.title}.`)
  const price = formatPrice(book)
  const actionHref = `/books?book=${encodeURIComponent(book.slug)}${free ? '&format=soft' : ''}#checkout`
  return (
    <article className="ecom-card ecom-card--row reveal" id={book.slug} style={delay(index + 1, 0.1)}>
      <div className="ecom-art ecom-art--row">
        {book.isNew && <span className="ecom-badge">New</span>}
        {free && !book.isNew && <span className="ecom-badge ecom-badge--free">Free</span>}
        <Img
          image={book.cover}
          className="book-img"
          alt={`Cover of ${book.title}`}
          widths={[360, 600]}
          sizes="(max-width: 960px) 40vw, 16vw"
        />
        <svg className="ecom-mini-wave" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,18 C75,0 135,36 215,14 C255,4 280,14 300,20 L300,44 L0,44 Z" fill="rgba(106,43,176,.14)" />
          <path d="M0,26 C80,8 145,42 225,20 C262,10 284,18 300,24 L300,44 L0,44 Z" fill="#ffffff" />
        </svg>
      </div>
      <div className="ecom-body">
        {book.audience && <p className="ecom-for">{book.audience}</p>}
        <h3 className="ecom-title ecom-title--sm">{book.title}</h3>
        {book.subtitle && <p className="ecom-sub">{book.subtitle}</p>}
        {book.description && <p className="ecom-desc ecom-desc--clamp">{book.description}</p>}
        {price && <p className={`ecom-price${free ? ' ecom-price--free' : ''}`}>{price}</p>}
        <div className="ecom-actions">
          {book.available !== false && (
            <a className="btn btn--dark btn--sm" href={actionHref}>
              {free ? 'Get free copy' : 'Get now'}
            </a>
          )}
          {whatsapp && (
            <a className="btn btn--outline-dark btn--sm ecom-wa-btn" href={order} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default async function BooksPage() {
  const { page = {}, settings = {}, launch, books = [] } = await getContent(BOOKS_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const { inside = {}, shop = {}, order = {}, bulk = {} } = page
  const parents = {
    ...BOOKS_PARENTS,
    ...Object.fromEntries(Object.entries(inside.parents || {}).filter(([, v]) => v && (!Array.isArray(v) || v.length))),
  }

  // Pin the newest / featured launch book in Column 1; remaining books share Column 2.
  const featuredBook =
    books.find((b) => b.isNew) ||
    books.find((b) => b.slug === launch?.book?.slug) ||
    books[0]
  const otherBooks = books.filter((b) => b._id !== featuredBook?._id)
  const launchSlug = featuredBook?.slug || launch?.book?.slug
  const buyHref = launchSlug ? `/books?book=${encodeURIComponent(launchSlug)}#checkout` : '#checkout'

  const audiences = inside.audiences?.length ? inside.audiences : FALLBACK_AUDIENCES
  const learnPoints = launch?.learn?.length ? launch.learn : LAUNCH_EXTRAS.learn

  return (
    <>
      {/* 1. Light-theme 2-column ecommerce book display FIRST */}
      <section className="books-storefront" id="shop" aria-labelledby="shop-title">
        <div className="books-store-head">
          <div>
            <Eyebrow dot>{shop.eyebrow || 'Books & Educational Resources'}</Eyebrow>
            <h1 className="books-store-title" id="shop-title">
              {shop.title || 'Practical books for teenagers, parents & schools'}
            </h1>
            <p className="books-store-sub">
              {shop.text || 'Thoughtful, faith-rooted guides by Oluwatosin David-Sat — available for online checkout, WhatsApp delivery, or bulk school orders.'}
            </p>
          </div>
          <nav className="books-store-nav" aria-label="On this page">
            <a href="#inside">About the new book</a>
            <a href="#checkout">Get now</a>
            <a href="#order">Request a copy</a>
            <a href="#bulk">Bulk orders</a>
          </nav>
        </div>

        {featuredBook && (
          <div className="ecom-grid">
            <div className="ecom-col-main">
              <FeaturedBookCard book={featuredBook} whatsapp={settings.whatsapp} />
            </div>
            {otherBooks.length > 0 && (
              <div className="ecom-col-side">
                {otherBooks.map((b, i) => (
                  <CompactBookCard key={b._id} book={b} whatsapp={settings.whatsapp} index={i} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Summarised guide to The Building Blocks for Teens — placed AFTER the books display */}
      <section className="section section--paper books-summary" id="inside" aria-labelledby="inside-title">
        <div className="summary-head">
          <div>
            <Eyebrow style={{ color: 'var(--crimson-700)' }}>Inside The Building Blocks for Teens</Eyebrow>
            <h2 className="h2" id="inside-title">Everything you need to know at a glance</h2>
          </div>
          <div className="actions">
            <a className="btn btn--dark" href={buyHref}>Get now <ArrowRight /></a>
            <a className="btn btn--outline-dark" href="#order">Request a copy</a>
          </div>
        </div>

        <div className="summary-grid">
          <div className="summary-card reveal">
            <p className="summary-tag">What readers learn</p>
            <h3>Practical clarity for the teenage years</h3>
            <ul className="book-learn-list">
              {learnPoints.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
          </div>

          <div className="summary-card reveal" style={delay(1)}>
            <p className="summary-tag">Who it’s for</p>
            <h3>Built for homes &amp; schools</h3>
            <ul className="summary-aud-list">
              {audiences.map((a) => (
                <li key={a._key || a.title}>
                  <b>{a.title}:</b> {a.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="summary-card reveal" style={delay(2)}>
            <p className="summary-tag">{parents.eyebrow || 'Why parents choose it'}</p>
            <h3>{parents.title || 'Why parents should consider it'}</h3>
            {parents.points?.length > 0 && (
              <ul className="book-learn-list">
                {parents.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            )}
          </div>
        </div>

        <div className="eco-strip reveal" id="ecosystem">
          <div className="eco-strip-head">
            <Eyebrow style={{ color: 'var(--crimson-700)' }}>Educational product ecosystem</Eyebrow>
            <h3>From the first chapter to lasting transformation</h3>
          </div>
          <ol className="eco-strip-grid">
            {ECOSYSTEM_STEPS.map((s) => (
              <li key={s.num}>
                <span className="eco-strip-num">{s.num}</span>
                <b>{s.title}</b>
                <p>{s.text}</p>
                <SmartLink className="how-to-link" href={s.href}>
                  {s.cta} <ArrowRight />
                </SmartLink>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Online checkout */}
      <section className="section" id="checkout" aria-labelledby="checkout-title">
        <div className="order">
          <div>
            <Eyebrow>Instant checkout</Eyebrow>
            <h2 className="h2" id="checkout-title">Get your copy</h2>
            <p className="lede">Pay securely with card or bank transfer — or grab a free resource with instant download to your email.</p>
          </div>
          <div className="order-card">
            <BookCheckout books={books} whatsapp={settings.whatsapp} />
          </div>
        </div>
      </section>

      {/* 4. Direct copy / WhatsApp request */}
      <section className="section" id="order" aria-labelledby="order-title" style={{ paddingTop: 0 }}>
        <div className="order">
          <div>
            <Eyebrow>{order.eyebrow || 'Request a copy'}</Eyebrow>
            <h2 className="h2" id="order-title">{order.title || 'Order via form or WhatsApp'}</h2>
            {order.steps?.length > 0 && (
              <ol className="steps">
                {order.steps.map((s) => (
                  <li key={s._key}><span><b>{s.title}</b>{s.text}</span></li>
                ))}
              </ol>
            )}
            {settings.email && (
              <p className="order-alt">
                Prefer email? Write to <a href={mailto(settings.email, 'Book order')}>{settings.email}</a>.
              </p>
            )}
          </div>
          <div className="order-card">
            {order.formTitle && <h3 className="h3">{order.formTitle}</h3>}
            <FormShell
              kind="bookOrderRequest"
              submitLabel="Place order"
              contact={contact}
              whatsappOrder={{ number: settings.whatsapp, intro: order.whatsappIntro || 'Hello Oluwatosin, I’d like to place a book order.' }}
            >
              <Field
                name="book"
                label="Book"
                full
                required
                options={[
                  ...books.map((b) => `${b.title}${b.isNew ? ' (new)' : ''}`),
                  ...(books.length > 1 ? [`All ${books.length === 3 ? 'three' : books.length} books`] : []),
                ]}
              />
              <Field name="copies" label="Copies" type="number" inputMode="numeric" min="1" defaultValue="1" required />
              <Field name="name" label="Full name" autoComplete="name" required />
              <Field name="email" label="Email address" type="email" inputMode="email" autoComplete="email" required />
              <Field name="whatsapp" label="WhatsApp number" type="tel" inputMode="tel" autoComplete="tel" required placeholder="e.g. 0803 123 4567" hint="Outside Nigeria? Start with + and your country code." />
              <Field name="city" label="Delivery city" autoComplete="address-level2" placeholder="e.g. Abuja" full />
              <Field name="note" label="Anything else?" type="textarea" full placeholder="Delivery address, gift note, questions…" />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>

      {/* 5. Bulk school & church orders */}
      <section className="inset" id="bulk" style={{ paddingBottom: 'clamp(44px, 7vh, 96px)' }}>
        <div className="panel bulk">
          <div>
            <Eyebrow>{bulk.eyebrow}</Eyebrow>
            <h2 className="h2">{bulk.title}</h2>
            {bulk.text && <p className="lede">{bulk.text}</p>}
          </div>
          <div className="actions">
            <Btn link={bulk.primary} contact={contact} className="btn btn--sun" />
            <Btn link={bulk.secondary} contact={contact} className="btn btn--ghost" />
          </div>
        </div>
      </section>
    </>
  )
}
