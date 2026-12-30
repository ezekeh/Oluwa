// Events page. Words and videos come from "Events page" in the editor.
import { getContent } from '@/lib/fetch'
import { EVENTS_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Btn, Eyebrow, Img, PreviewVideo, RichText, playsVideo, delay } from '@/components/ui'
import { STAGE_PHOTO } from '@/lib/defaults'
import { CardText } from '@/components/sections'
import { Play } from '@/components/Icons'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/events.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('eventsPage')

const PlayBadge = ({ style }) => (
  <span className="work-play" aria-hidden="true" style={style}><Play /></span>
)

export default async function EventsPage() {
  const { page = {}, settings = {} } = await getContent(EVENTS_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const { hero = {}, conference = {}, highlights = {}, register = {}, speaking = {}, invite = {} } = page

  return (
    <>
      <section className="page-hero conf-hero" aria-labelledby="events-title">
        <div className="conf-card">
          <div className="conf-copy">
            <Eyebrow dot>{hero.eyebrow}</Eyebrow>
            <h1 className="conf-title" id="events-title">
              {hero.kicker && <span className="conf-kicker">{hero.kicker}</span>}
              <span className="conf-name">{hero.name}</span>
              {(hero.sub || hero.subItalic) && (
                <span className="conf-sub">{hero.sub} {hero.subItalic && <em>{hero.subItalic}</em>}</span>
              )}
            </h1>
            {hero.text && <p className="lede">{hero.text}</p>}
            <div className="actions" style={{ marginTop: 'clamp(20px, 3.6vh, 40px)' }}>
              <Btn link={hero.button} contact={contact} />
              {hero.video?.url && hero.videoLabel && (
                <button className="btn btn--ghost" type="button" {...playsVideo(hero.video, `${hero.name} ${hero.sub || ''} highlights`)}>
                  <Play />
                  {hero.videoLabel}
                </button>
              )}
            </div>
          </div>
          {hero.reels?.length > 0 && (
            <div className="reel-wall" aria-hidden="true">
              {hero.reels.map((clip) => (
                <div className="reel" key={clip._key}>
                  <PreviewVideo clip={clip} width={360} afterLoad posterNow />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <nav className="jump" aria-label="On this page">
        <a href="#purpose-conference">Purpose Conference</a>
        <a href="#highlights">Highlights</a>
        <a href="#register">Register interest</a>
        <a href="#speaking">Speaking</a>
        <a href="#invite">Invite Oluwatosin</a>
      </nav>

      <section className="section" id="purpose-conference" aria-labelledby="pc-title">
        <div className="conf-about">
          <div>
            <Eyebrow className="reveal">{conference.eyebrow}</Eyebrow>
            <h2 className="h2 reveal" id="pc-title" style={{ '--d': '.06s' }}>{conference.title}</h2>
            <div className="prose reveal" style={{ '--d': '.12s' }}><RichText value={conference.body} /></div>
          </div>
          {conference.editions?.length > 0 && (
            <ol className="editions reveal" style={{ '--d': '.1s' }}>
              {conference.editions.map((e) => (
                <li key={e._key} className={`edition${e.highlight ? ' is-next' : ''}`}>
                  <b>{e.year}</b>
                  <span>{e.name}</span>
                  {e.text && <small>{e.text}</small>}
                </li>
              ))}
            </ol>
          )}
        </div>
        {conference.expect?.length > 0 && (
          <ul className="expect">
            {conference.expect.map((x, i) => (
              <li key={x._key} className="reveal" style={delay(i, 0.06)}>
                <p className="how-num">{String(i + 1).padStart(2, '0')}</p>
                <h3>{x.title}</h3>
                {x.text && <p>{x.text}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {highlights.items?.length > 0 && (
        <section className="section" id="highlights" aria-labelledby="hl-title" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <div>
              <Eyebrow>{highlights.eyebrow}</Eyebrow>
              <h2 className="h2" id="hl-title">{highlights.title}</h2>
            </div>
          </div>
          <ul className="reels">
            {highlights.items.map((h, i) => (
              <li key={h._key} className="reveal" style={delay(i)}>
                <button className="work-card" type="button" {...playsVideo(h.video, [h.kicker, h.title].filter(Boolean).join(': '))}>
                  <PreviewVideo clip={h.video} className="work-media" width={540} />
                  <PlayBadge />
                  <CardText kicker={h.kicker} title={h.title} line={h.line} autoSize={false} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section section--paper" id="register" aria-labelledby="reg-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>{register.eyebrow}</Eyebrow>
            <h2 className="h2" id="reg-title">{register.title}</h2>
            {register.text && <p className="lede">{register.text}</p>}
          </div>
          <div className="form-card">
            <FormShell
              kind="eventRegistration"
              formName={`${[hero.name, hero.sub].filter(Boolean).join(' ') || 'Purpose Conference'}: register interest`}
              submitLabel="Register interest"
              contact={contact}
              note="If you’re under 18, please register with a parent’s or guardian’s permission."
            >
              <ContactFields />
              <Field name="registeringAs" label="I’m registering as" options={register.options || []} required />
              <Field name="people" label="How many people?" type="number" inputMode="numeric" min="1" defaultValue="1" required full />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>

      <section className="section stage-section" id="speaking" aria-labelledby="speak-title">
        <Img image={settings.stagePhoto?.asset ? settings.stagePhoto : STAGE_PHOTO} alt="" className="stage-bg" widths={[960, 1440, 1920, 2560]} sizes="100vw" />
        <div className="speak">
          {speaking.video?.url && (
            <figure className="reveal" style={{ margin: 0 }}>
              <button className="work-card" type="button" style={{ aspectRatio: '4 / 5' }} {...playsVideo(speaking.video, speaking.title)}>
                <PreviewVideo clip={speaking.video} className="work-media" width={720} />
                <PlayBadge style={{ width: '12cqi' }} />
                <CardText kicker={speaking.cardKicker} title={speaking.cardTitle} subItalic={speaking.cardItalic} />
              </button>
            </figure>
          )}
          <div>
            <Eyebrow className="reveal">{speaking.eyebrow}</Eyebrow>
            <h2 className="h2 reveal" id="speak-title" style={{ '--d': '.06s' }}>{speaking.title}</h2>
            {speaking.text && <p className="lede reveal" style={{ '--d': '.12s' }}>{speaking.text}</p>}
            {speaking.topics?.length > 0 && (
              <ul className="topics reveal" style={{ '--d': '.18s' }} aria-label="Popular topics">
                {speaking.topics.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
            {speaking.audiences && (
              <p className="audiences reveal" style={{ '--d': '.22s' }}><b>Audiences:</b> {speaking.audiences}</p>
            )}
            <div className="actions reveal" style={{ '--d': '.26s' }}>
              <Btn link={speaking.button} contact={contact} arrow />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="invite" aria-labelledby="invite-title" style={{ paddingTop: 0 }}>
        <div className="form-wrap">
          <div>
            <Eyebrow>{invite.eyebrow}</Eyebrow>
            <h2 className="h2" id="invite-title">{invite.title}</h2>
            {invite.text && <p className="lede">{invite.text}</p>}
          </div>
          <div className="form-card">
            <FormShell kind="speakingInvitation" submitLabel="Send invitation" contact={contact}>
              <Field name="name" label="Full name" autoComplete="name" required />
              <Field name="organisation" label="Organisation" autoComplete="organization" required />
              <Field name="email" label="Email address" type="email" inputMode="email" autoComplete="email" required />
              <Field name="whatsapp" label="WhatsApp number" type="tel" inputMode="tel" autoComplete="tel" required placeholder="e.g. 0803 123 4567" hint="Outside Nigeria? Start with + and your country code." />
              <Field name="eventName" label="Event name" required />
              <Field name="eventDate" label="Date" type="date" />
              <Field name="place" label="City / venue" />
              <Field name="audience" label="Audience" options={invite.audiences || []} />
              <Field name="message" label="Topic or message" type="textarea" full placeholder="What would you like Oluwatosin to speak about? Roughly how many people?" />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
    </>
  )
}
