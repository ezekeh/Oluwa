// Home page. Words and pictures come from "Home page" in the editor.
import { getContent } from '@/lib/fetch'
import { HOME_QUERY } from '@/lib/queries'
import { hrefOf } from '@/lib/links'
import { imageUrl, imageSrcSet, imageSize, hotspotPosition } from '@/lib/image'
import { Btn, Eyebrow, SmartLink, Img, Media, PreviewVideo, Lines, playsVideo } from '@/components/ui'
import { Stats, CtaBand, CardText, CardShell, Launch, ShelfBook } from '@/components/sections'
import { ChevronLeft, ChevronRight, Play } from '@/components/Icons'
import '@/styles/home.css'

export const revalidate = 60 // seconds: how quickly published changes appear

function Hero({ hero = {}, event = {} }) {
  const photo = hero.image
  const phone = hero.phoneImage?.asset ? hero.phoneImage : photo
  const phoneShape = hero.phoneImage?.asset ? undefined : 0.78 // cut a tall version from the wide photo
  const desktopSizes = '(max-width: 900px) 1352px, 100vw'
  const desktopSet = imageSrcSet(photo, [960, 1440, 1920, 2560])
  const phoneSet = imageSrcSet(phone, [600, 900, 1200], { aspect: phoneShape })
  const desktopSrc = imageUrl(photo, { width: 1920 })
  const phoneSrc = imageUrl(phone, { width: 900, aspect: phoneShape })
  const { width, height } = imageSize(photo)
  const eventLabel = [event.label, event.kicker, event.name, event.sub, event.subItalic].filter(Boolean).join(' ')

  return (
    <section className="hero" aria-label="Introduction">
      {/* Start downloading the right photo for the screen straight away */}
      {photo && (
        <>
          <link rel="preload" as="image" href={desktopSrc} imageSrcSet={desktopSet} imageSizes={desktopSizes} media="(min-width: 601px)" fetchPriority="high" />
          <link rel="preload" as="image" href={phoneSrc} imageSrcSet={phoneSet} imageSizes="100vw" media="(max-width: 600px)" fetchPriority="high" />
        </>
      )}
      <div className="hero-card">
        {photo && (
          <picture>
            <source media="(max-width: 600px)" srcSet={phoneSet || phoneSrc} sizes="100vw" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-bg"
              src={desktopSrc}
              srcSet={desktopSet}
              sizes={desktopSet ? desktopSizes : undefined}
              width={width}
              height={height}
              fetchPriority="high"
              alt={photo.alt || ''}
              style={{ '--pos': hotspotPosition(photo, '50% 14%') }}
            />
          </picture>
        )}
        <div className="hero-shade" aria-hidden="true" />

        <div className="hero-copy">
          <h1 className="hero-title"><Lines text={hero.headline} /></h1>
          {hero.subtitle && <p className="hero-sub">{hero.subtitle}</p>}
          <Btn link={hero.button} className="pill hero-cta" />
        </div>

        {event.video?.url && (
          <button className="event" type="button" {...playsVideo(event.video, eventLabel)} aria-label={`${eventLabel}. Play video`}>
            {event.label && (
              <span className="event-label"><span className="dot" aria-hidden="true" />{event.label}</span>
            )}
            <span className="event-media">
              <PreviewVideo clip={event.video} width={960} afterLoad posterNow />
              <span className="event-title">
                {event.kicker && <span className="event-kicker">{event.kicker}</span>}
                {event.name && <span className="event-name">{event.name}</span>}
                {(event.sub || event.subItalic) && (
                  <span className="event-sub">{event.sub} {event.subItalic && <em>{event.subItalic}</em>}</span>
                )}
              </span>
              <span className="play" aria-hidden="true"><Play /></span>
            </span>
          </button>
        )}
      </div>
    </section>
  )
}

function WhatIDo({ work = {}, contact }) {
  const cards = work.cards || []
  if (!cards.length) return null
  return (
    <section className="work" id="work" aria-labelledby="work-title" data-carousel="">
      <div className="work-head">
        <div className="work-heading">
          <h2 id="work-title">{work.title}</h2>
          {work.more?.label && (
            <SmartLink className="work-more" href={hrefOf(work.more, contact)}>
              {work.more.label}
              <ChevronRight width={2.2} />
            </SmartLink>
          )}
        </div>
        <div className="work-arrows">
          <button className="round" type="button" data-scroll="prev" aria-label="Previous" aria-controls="workTrack"><ChevronLeft /></button>
          <button className="round" type="button" data-scroll="next" aria-label="Next" aria-controls="workTrack"><ChevronRight /></button>
        </div>
      </div>
      <ul className="work-track" id="workTrack">
        {cards.map((card) => (
          <li key={card._key}>
            <CardShell href={hrefOf(card, contact)}>
              <Media media={card.media} className="work-media" sizes="(max-width: 700px) 74vw, 24vw" aspect={3 / 4} />
              <CardText {...card} />
            </CardShell>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Meet({ meet = {}, stats, contact }) {
  return (
    <section className="section meet" id="about" aria-labelledby="meet-title">
      <div className="meet-grid">
        {meet.photo?.asset && (
          <figure className="meet-photo reveal">
            <Img image={meet.photo} aspect={4 / 5} widths={[480, 720, 960]} sizes="(max-width: 900px) 90vw, 38vw" />
            {meet.caption && <figcaption>{meet.caption}</figcaption>}
          </figure>
        )}
        <div className="meet-copy">
          <Eyebrow className="reveal">{meet.eyebrow}</Eyebrow>
          <h2 className="h2 reveal" id="meet-title" style={{ '--d': '.06s' }}>{meet.title}</h2>
          {meet.text && <p className="lede reveal" style={{ '--d': '.12s' }}>{meet.text}</p>}
          <div className="actions reveal" style={{ '--d': '.18s' }}>
            <Btn link={meet.primary} contact={contact} arrow />
            <Btn link={meet.secondary} contact={contact} className="btn btn--ghost" />
          </div>
          <Stats stats={stats} className="meet-stats reveal" style={{ '--d': '.24s' }} />
        </div>
      </div>
    </section>
  )
}

export default async function HomePage() {
  const { page = {}, settings = {}, launch, books = [] } = await getContent(HOME_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const shelf = page.shelf || {}

  return (
    <>
      <Hero hero={page.hero} event={page.event} />
      <WhatIDo work={page.work} contact={contact} />
      {launch?.showOnHome && <Launch launch={launch} />}
      <Meet meet={page.meet} stats={settings.stats} contact={contact} />

      {books.length > 0 && (
        <section className="section section--paper" aria-labelledby="shelf-title">
          <div className="section-head">
            <div>
              <Eyebrow>{shelf.eyebrow}</Eyebrow>
              <h2 className="h2" id="shelf-title">{shelf.title}</h2>
            </div>
            <Btn link={shelf.button} contact={contact} className="btn btn--dark" arrow />
          </div>
          <ul className="shelf-grid">
            {books.map((book, i) => <ShelfBook key={book._id} book={book} index={i} />)}
          </ul>
        </section>
      )}

      <CtaBand cta={page.cta} contact={contact} />
    </>
  )
}
