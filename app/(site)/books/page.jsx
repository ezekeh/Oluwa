// Shop Books page. The top comes from "Book launch", the shelf from "Books",
// everything else from "Shop Books page" in the editor.
import { getContent } from '@/lib/fetch'
import { BOOKS_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { mailto, whatsappLink } from '@/lib/links'
import { BOOKS_PARENTS } from '@/lib/defaults'
import { Btn, Eyebrow, Img, RichText, delay } from '@/components/ui'
import { Launch } from '@/components/sections'
import { FormShell, Field, Consent } from '@/components/Forms'
import { BookCheckout } from '@/components/BookCheckout'
import '@/styles/books.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('booksPage')

// Background of each book's tile (chosen in the editor as a colour name).
const TILES = {
  crimson: 'radial-gradient(70% 60% at 50% 45%, #b3243a 0%, #4a0a19 70%, #2c0610 100%)',
  magenta: 'radial-gradient(70% 60% at 50% 45%, #b8327a 0%, #4b1255 70%, #250a2f 100%)',
  purple: 'radial-gradient(70% 60% at 50% 45%, #8a4fd6 0%, #3a1361 70%, #1c0830 100%)',
  ember: 'radial-gradient(70% 60% at 50% 45%, #ff7a45 0%, #6d1222 70%, #2c0610 100%)',
}

function Product({ book, index, whatsapp }) {
  const order = whatsappLink(whatsapp, `Hello Oluwatosin, I’d like to order ${book.title}.`)
  return (
    <li className="product reveal" id={book.slug} style={{ ...delay(index), '--tile': TILES[book.tile] || TILES.purple }}>
      <div className="product-art">
        <Img image={book.cover} className="book-img" alt={`Cover of ${book.title}`} widths={[480, 800]} sizes="(max-width: 1100px) 40vw, 24vw" />
        {book.isNew && <span className="new-badge">New</span>}
      </div>
      <div className="product-body">
        {book.audience && <p className="product-for">{book.audience}</p>}
        <h3>{book.title}</h3>
        {book.subtitle && <p className="product-sub">{book.subtitle}</p>}
        {book.description && <p className="product-text">{book.description}</p>}
        {book.price && <p className="product-price">{book.price}</p>}
        <div className="actions">
          {book.available !== false && (
            <a className="btn btn--sun" href={`/books?book=${encodeURIComponent(book.slug)}#checkout`}>Buy online</a>
          )}
          {whatsapp && <a className="btn btn--whatsapp" href={order} target="_blank" rel="noopener">Order on WhatsApp</a>}
        </div>
      </div>
    </li>
  )
}

export default async function BooksPage() {
  const { page = {}, settings = {}, launch, books = [] } = await getContent(BOOKS_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const { inside = {}, shop = {}, order = {}, bulk = {} } = page
  const parents = { ...BOOKS_PARENTS, ...Object.fromEntries(Object.entries(inside.parents || {}).filter(([, v]) => v && (!Array.isArray(v) || v.length))) }
  const launchSlug = launch?.book?.slug

  return (
    <>
      <Launch launch={launch} hero author={settings.siteName} />

      <nav className="jump" aria-label="On this page">
        <a href="#inside">Inside the book</a>
        <a href="#shop">All books</a>
        <a href="#order">How to order</a>
        <a href="#bulk">Bulk orders</a>
      </nav>

      <section className="section section--paper" id="inside" aria-labelledby="inside-title" style={{ marginTop: 'var(--gutter)' }}>
        <div className="inside">
          <div className="inside-intro">
            <Eyebrow style={{ color: 'var(--crimson-700)' }}>{inside.eyebrow}</Eyebrow>
            <h2 className="h2" id="inside-title">{inside.title}</h2>
            <div className="lede"><RichText value={inside.text} /></div>
            {inside.buttonLabel && (
              <div className="actions"><a className="btn btn--dark" href="#order">{inside.buttonLabel}</a></div>
            )}
          </div>
          <ol className="pillars">
            {(inside.pillars || []).map((p, i) => (
              <li key={p._key} className="pillar reveal" style={delay(i)}>
                <span className="pillar-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{p.title}{p.italic && <>: <em>{p.italic}</em></>}</h3>
                {p.text && <p>{p.text}</p>}
              </li>
            ))}
          </ol>
        </div>
        {inside.audiences?.length > 0 && (
          <ul className="audience">
            {inside.audiences.map((a, i) => (
              <li key={a._key} className="reveal" style={delay(i)}><b>{a.title}</b>{a.text && <p>{a.text}</p>}</li>
            ))}
          </ul>
        )}
        <div className="parents-why reveal">
          <div>
            <Eyebrow style={{ color: 'var(--crimson-700)' }}>{parents.eyebrow}</Eyebrow>
            <h3 className="h2">{parents.title}</h3>
            {parents.text && <p className="lede">{parents.text}</p>}
          </div>
          <div>
            {parents.points?.length > 0 && (
              <ul className="parents-points">
                {parents.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            )}
            <div className="actions">
              {launchSlug && <a className="btn btn--dark" href={`/books?book=${encodeURIComponent(launchSlug)}#checkout`}>Buy online</a>}
              <a className="btn btn--outline-dark" href="#order">Request a copy</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="shop" aria-labelledby="shop-title">
        <div className="section-head">
          <div>
            <Eyebrow>{shop.eyebrow}</Eyebrow>
            <h2 className="h2" id="shop-title">{shop.title}</h2>
            {shop.text && <p className="lede">{shop.text}</p>}
          </div>
        </div>
        <ul className="shop">
          {books.map((b, i) => <Product key={b._id} book={b} index={i} whatsapp={settings.whatsapp} />)}
        </ul>
      </section>

      <section className="section" id="checkout" aria-labelledby="checkout-title" style={{ paddingTop: 0 }}>
        <div className="order">
          <div>
            <Eyebrow>Online checkout</Eyebrow>
            <h2 className="h2" id="checkout-title">Buy online</h2>
            {shop.text && <p className="lede">Pay securely with card or bank transfer. Soft copies are delivered straight to your email after payment.</p>}
          </div>
          <div className="order-card">
            <BookCheckout books={books} whatsapp={settings.whatsapp} />
          </div>
        </div>
      </section>

      <section className="section" id="order" aria-labelledby="order-title" style={{ paddingTop: 0 }}>
        <div className="order">
          <div>
            <Eyebrow>{order.eyebrow}</Eyebrow>
            <h2 className="h2" id="order-title">{order.title}</h2>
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
