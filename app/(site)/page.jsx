// Home page. Words and pictures come from "Home page" in the editor.
import { getContent } from '@/lib/fetch'
import { HOME_QUERY } from '@/lib/queries'
import { hrefOf } from '@/lib/links'
import { imageUrl, imageSrcSet, imageSize, hotspotPosition } from '@/lib/image'
import { HOME_PATHS, HOME_EXPERTISE } from '@/lib/defaults'
import { Btn, Eyebrow, SmartLink, Img, Media, PreviewVideo, Lines, playsVideo, delay } from '@/components/ui'
import { Stats, CtaBand, CardText, CardShell, Launch, ShelfBook } from '@/components/sections'
import TestimonialShowcase from '@/components/TestimonialShowcase'
import PureAndSaneImpact from '@/components/PureAndSaneImpact'
import { ArrowRight, ChevronLeft, ChevronRight, Play } from '@/components/Icons'
import '@/styles/home.css'

export const revalidate = 60 // seconds: how quickly published changes appear

// Headlines longer than this are set a little smaller so they still fit on one screen.
const isLong = (text) => String(text || '').replace(/\s+/g, ' ').trim().length > 50

const MEET_PHOTO_BASE = 'https://res.cloudinary.com/dytz7qmuv/image/upload'
const MEET_PHOTO_ID = 'v1798570553/Gemini_Generated_Image_0138dfb3e628b5cb_ktzpnt.jpg'
const LIGHT_HERO_ID = 'v1798627418/Gemini_Generated_Image_50482342dc633a38_yimsod.jpg'
const lightHeroUrl = (transforms) => `${MEET_PHOTO_BASE}/${transforms}/${LIGHT_HERO_ID}`
const LIGHT_HERO_DESKTOP_SRC = lightHeroUrl('w_1600,f_auto,q_auto')
const LIGHT_HERO_DESKTOP_SET = [800, 1200, 1600, 1920].map((w) => `${lightHeroUrl(`w_${w},f_auto,q_auto`)} ${w}w`).join(', ')
const LIGHT_HERO_MOBILE_SRC = lightHeroUrl('c_fill,g_north,ar_4:5,w_900,f_auto,q_auto')
const LIGHT_HERO_MOBILE_SET = [600, 900, 1200].map((w) => `${lightHeroUrl(`c_fill,g_north,ar_4:5,w_${w},f_auto,q_auto`)} ${w}w`).join(', ')
const MEET_VIDEO = {
  url: 'https://res.cloudinary.com/dytz7qmuv/video/upload/v1798570577/Oluwatosin_David-Sat___Teen_Coach___Mentor___Q___A_time_at_GSS_Garki.__See_the_lies_they_are_being_fed_with.___Instagram_v6yjd8.mp4',
  previewStart: 0,
  previewLength: 10,
  focus: 28,
}

function Hero({ hero = {}, event = {}, siteTheme = 'dark' }) {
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
      {/* Start downloading the right photo for the screen and active theme straight away */}
      {siteTheme === 'light' ? (
        <>
          <link rel="preload" as="image" href={LIGHT_HERO_DESKTOP_SRC} imageSrcSet={LIGHT_HERO_DESKTOP_SET} imageSizes="100vw" media="(min-width: 901px)" fetchPriority="high" />
          <link rel="preload" as="image" href={LIGHT_HERO_MOBILE_SRC} imageSrcSet={LIGHT_HERO_MOBILE_SET} imageSizes="100vw" media="(max-width: 900px)" fetchPriority="high" />
        </>
      ) : (
        photo && siteTheme !== 'system' && (
          <>
            <link rel="preload" as="image" href={desktopSrc} imageSrcSet={desktopSet} imageSizes={desktopSizes} media="(min-width: 601px)" fetchPriority="high" />
            <link rel="preload" as="image" href={phoneSrc} imageSrcSet={phoneSet} imageSizes="100vw" media="(max-width: 600px)" fetchPriority="high" />
          </>
        )
      )}
      <div className="hero-card">
        {photo && siteTheme !== 'light' && (
          <picture className="hero-picture hero-picture--dark">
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
              alt={photo.alt || 'Oluwatosin David-Sat, youth development coach and mentor'}
              style={{ '--pos': hotspotPosition(photo, '50% 14%') }}
            />
          </picture>
        )}
        {siteTheme !== 'dark' && (
          <picture className="hero-picture hero-picture--light">
            <source media="(max-width: 900px)" srcSet={LIGHT_HERO_MOBILE_SET} sizes="100vw" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-bg hero-bg--light"
              src={LIGHT_HERO_DESKTOP_SRC}
              srcSet={LIGHT_HERO_DESKTOP_SET}
              sizes="100vw"
              width={1200}
              height={675}
              fetchPriority={siteTheme === 'light' ? 'high' : 'auto'}
              loading={siteTheme === 'light' ? 'eager' : 'lazy'}
              alt="Oluwatosin David-Sat seated in a bright sunlit studio"
            />
          </picture>
        )}
        <div className="hero-shade" aria-hidden="true" />

        <div className="hero-copy">
          <h1 className={isLong(hero.headline) ? 'hero-title hero-title--long' : 'hero-title'}><Lines text={hero.headline} /></h1>
          {hero.subtitle && <p className="hero-sub">{hero.subtitle}</p>}
          <div className="hero-actions">
            <Btn link={hero.button} className="pill hero-cta" />
            <Btn link={hero.secondary} className="pill hero-cta hero-cta--ghost" />
          </div>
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

/** "How can I help you?": one card per kind of visitor, each with its next step. */
function Paths({ paths = {}, contact }) {
  const cards = paths.cards?.length ? paths.cards : HOME_PATHS.cards
  return (
    <section className="section section--tight paths" id="start" aria-labelledby="paths-title">
      <div className="section-head">
        <div>
          <Eyebrow>{paths.eyebrow || HOME_PATHS.eyebrow}</Eyebrow>
          <h2 className="h2" id="paths-title">{paths.title || HOME_PATHS.title}</h2>
        </div>
      </div>
      <ul className="paths-grid">
        {cards.map((card, i) => {
          const href = hrefOf(card.link, contact)
          const body = (
            <>
              <span className="path-who">{card.who}</span>
              <span className="path-title">{card.title}</span>
              {card.text && <span className="path-text">{card.text}</span>}
              {href && card.link?.label && <span className="path-go">{card.link.label}<ArrowRight /></span>}
            </>
          )
          return (
            <li key={card._key || i} className="reveal" style={delay(i, 0.06)}>
              {href ? <SmartLink href={href} className="path-card">{body}</SmartLink> : <div className="path-card">{body}</div>}
            </li>
          )
        })}
      </ul>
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

function Meet({ stats }) {
  const photoSrc = `${MEET_PHOTO_BASE}/c_fill,g_face:center,ar_16:10,w_960,f_auto,q_auto/${MEET_PHOTO_ID}`
  const photoSrcSet = [640, 960, 1280]
    .map((w) => `${MEET_PHOTO_BASE}/c_fill,g_face:center,ar_16:10,w_${w},f_auto,q_auto/${MEET_PHOTO_ID} ${w}w`)
    .join(', ')

  return (
    <section className="meet-showcase" id="about" aria-labelledby="meet-title">
      <div className="meet-bento">
        <figure className="meet-photo-card reveal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            srcSet={photoSrcSet}
            sizes="(max-width: 900px) 94vw, 52vw"
            width={960}
            height={600}
            loading="lazy"
            decoding="async"
            alt="Oluwatosin David-Sat, teen coach and youth mentor"
          />
        </figure>

        <div className="meet-copy-cell">
          <h2 className="meet-headline reveal" id="meet-title">
            Are you raising a teenager who aces their exams, yet still feels lost about who they really are?
          </h2>
          <p className="meet-body reveal" style={{ '--d': '.08s' }}>
            We believe strong values and clear identity shape a lasting future. And no matter what pressures your
            teenager is facing today, we are here to help you guide them with confidence. Meet the former biochemist
            and school vice principal who has helped over 5,000 students discover their worth and purpose.
          </p>
          <div className="meet-cta-wrap reveal" style={{ '--d': '.14s' }}>
            <SmartLink href="/about" className="meet-cta">
              Meet Oluwatosin David Sat
            </SmartLink>
          </div>
        </div>

        <span className="meet-mobile-bridge" aria-hidden="true">
          <svg viewBox="0 0 120 24" preserveAspectRatio="none">
            <path d="M0,0 L120,0 C100,0 92,5 92,12 C92,19 100,24 120,24 L0,24 C20,24 28,19 28,12 C28,5 20,0 0,0 Z" />
          </svg>
        </span>

        <div className="meet-cred-cell">
          {stats?.length > 0 && (
            <>
              <p className="meet-cred-label">Impact in numbers</p>
              <Stats stats={stats} className="meet-stats reveal" style={{ '--d': '.18s' }} />
            </>
          )}
        </div>

        <button
          type="button"
          className="meet-video-card reveal"
          style={{ '--d': '.12s' }}
          {...playsVideo(MEET_VIDEO, 'Meet Oluwatosin David-Sat')}
          aria-label="Watch video: Meet Oluwatosin David-Sat"
        >
          <PreviewVideo clip={MEET_VIDEO} width={720} posterNow className="meet-video" />
          <span className="meet-watch">
            <Play />
            <span>Watch video</span>
          </span>
        </button>
      </div>
    </section>
  )
}

export default async function HomePage() {
  const { page = {}, settings = {}, launch, books = [], testimonials = [] } = await getContent(HOME_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const shelf = page.shelf || {}

  return (
    <>
      <Hero hero={page.hero} event={page.event} siteTheme={settings.siteTheme || 'dark'} />
      <Paths paths={page.paths} contact={contact} />
      <WhatIDo work={page.work} contact={contact} />
      {launch?.showOnHome && <Launch launch={launch} />}
      <Meet meet={page.meet} stats={settings.stats} contact={contact} />

      {books.length > 0 && (() => {
        const featured = books.find((b) => b.isNew) || books[0]
        const rest = books.filter((b) => b._id !== featured._id)
        return (
          <section className="section section--paper" aria-labelledby="shelf-title">
            <div className="section-head">
              <div>
                <Eyebrow>{shelf.eyebrow || 'Books & Resources'}</Eyebrow>
                <h2 className="h2" id="shelf-title">{shelf.title || 'Read, reflect, grow'}</h2>
              </div>
              <Btn link={shelf.button} contact={contact} className="btn btn--dark" arrow />
            </div>
            <div className="shelf-two-col">
              <ul className="shelf-col shelf-col--featured">
                <ShelfBook book={featured} index={0} featured />
              </ul>
              {rest.length > 0 && (
                <ul className="shelf-col shelf-col--stack">
                  {rest.map((book, i) => <ShelfBook key={book._id} book={book} index={i + 1} />)}
                </ul>
              )}
            </div>
          </section>
        )
      })()}

      <PureAndSaneImpact stats={settings.stats} />

      <TestimonialShowcase testimonials={testimonials} variant="dark" showShare />

      <CtaBand cta={page.cta} contact={contact} />
    </>
  )
}
