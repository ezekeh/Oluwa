// Speaking page: the speaker profile event organisers need, keynote topics, videos,
// testimonials and the booking form. Words come from "Speaking page" in the editor.
import { getContent } from '@/lib/fetch'
import { SPEAKING_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { SPEAKER_PROFILE, SPEAKING_VIDEOS } from '@/lib/defaults'
import { Eyebrow, Btn, Img, PreviewVideo, playsVideo, delay } from '@/components/ui'
import { CtaBand, CardText } from '@/components/sections'
import { Play } from '@/components/Icons'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/events.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('speakingPage')

const FALLBACK_TOPICS = [
  { title: 'Purpose & Identity', text: 'Helping young people discover who they are and why they matter.' },
  { title: 'Self-Esteem', text: 'Building a healthy sense of worth that isn’t swayed by others.' },
  { title: 'Peer Pressure', text: 'Empowering teenagers to stand firm under social pressure.' },
  { title: 'Healthy Relationships', text: 'Building friendships and relationships rooted in respect and values.' },
  { title: 'Raising Children with Purpose', text: 'Practical guidance for parents raising intentional, godly children.' },
  { title: 'Teenage Choices & Consequences', text: 'How the choices of today shape the future, and how to choose well.' },
]
const FALLBACK_AUDIENCES = ['Teenagers / students', 'Parents', 'Teachers', 'Youth group', 'Conference / mixed']

const PlayBadge = () => (
  <span className="work-play" aria-hidden="true"><Play /></span>
)

/** The videos to show: the ones chosen for this page, or else the Events page's speaking video and highlights. */
function pickVideos(page, events = {}) {
  const own = (page.videos?.items || []).filter((v) => v.video?.url)
  if (own.length) return own
  const fromEvents = []
  const s = events.speaking
  if (s?.video?.url) fromEvents.push({ _key: 'speaking', kicker: s.cardKicker, title: s.cardTitle || 'Speaking', line: s.cardItalic, video: s.video })
  return [...fromEvents, ...(events.highlights || [])].slice(0, 6)
}

export default async function SpeakingPage() {
  const { page = {}, settings = {}, events = {}, photo = {}, engagements = [], testimonials = [] } = await getContent(SPEAKING_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const topics = page.topics?.length ? page.topics : FALLBACK_TOPICS
  const hero = page.hero || {}
  const invite = page.invite || {}
  const profile = { ...SPEAKER_PROFILE, ...Object.fromEntries(Object.entries(page.profile || {}).filter(([, v]) => v && (!Array.isArray(v) || v.length))) }
  const profilePhoto = profile.photo?.asset ? profile.photo : photo?.image
  const videos = pickVideos(page, events || {})
  const videoHead = { ...SPEAKING_VIDEOS, ...Object.fromEntries(Object.entries(page.videos || {}).filter(([k, v]) => k !== 'items' && v)) }
  const audiences = events?.audiences?.length ? events.audiences : FALLBACK_AUDIENCES

  return (
    <>
      <section className="page-hero" aria-labelledby="speaking-title">
        <div className="section-head" style={{ display:'block' }}>
          <Eyebrow dot>{hero.eyebrow || 'Speaking'}</Eyebrow>
          <h1 className="display" id="speaking-title" style={{ marginTop: 12 }}>{hero.title || 'Invite Oluwatosin to speak to your audience'}</h1>
          <p className="lede" style={{ marginTop: 18, maxWidth: 760 }}>{hero.text || 'High-energy, faith-rooted, practical sessions for schools, churches, conferences and youth organisations — shaped by years as a teacher, counsellor and Vice Principal.'}</p>
          <div className="actions" style={{ marginTop: 28 }}>
            <a className="btn" href="#invite">Invite me to speak</a>
            <a className="btn btn--ghost" href="#topics">Keynote topics</a>
          </div>
        </div>
      </section>

      <section className="section" id="profile" aria-labelledby="profile-title">
        <div className={profilePhoto?.asset ? 'speak speaker' : 'speaker'} style={profilePhoto?.asset ? undefined : { maxWidth: 820 }}>
          {profilePhoto?.asset && (
            <figure className="speaker-photo reveal">
              <Img image={profilePhoto} aspect={4 / 5} widths={[480, 720, 960]} sizes="(max-width: 900px) 90vw, 40vw" />
            </figure>
          )}
          <div>
            <Eyebrow className="reveal">{profile.eyebrow}</Eyebrow>
            <h2 className="h2 reveal" id="profile-title" style={{ '--d': '.06s' }}>{profile.title}</h2>
            {profile.text && <p className="lede reveal" style={{ '--d': '.12s' }}>{profile.text}</p>}
            {profile.credentials?.length > 0 && (
              <ul className="ticks speaker-creds reveal" style={{ '--d': '.18s' }} aria-label="Credentials">
                {profile.credentials.map((c) => <li key={c}>{c}</li>)}
              </ul>
            )}
            <div className="actions reveal" style={{ '--d': '.24s' }}>
              <Btn link={profile.button} contact={contact} arrow />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper" id="topics" aria-labelledby="topics-title">
        <div className="section-head"><div><Eyebrow>Keynote topics</Eyebrow><h2 className="h2" id="topics-title">Messages that move young people to action</h2></div></div>
        <ul className={topics.length % 3 === 0 ? 'expect expect--three' : 'expect'} style={{ marginTop: 0 }}>
          {topics.map((t, i) => (
            <li key={t._key || t.title} className="reveal" style={delay(i)}>
              <p className="how-num">{String(i + 1).padStart(2,'0')}</p>
              <h3>{t.title}</h3>
              {t.text && <p>{t.text}</p>}
            </li>
          ))}
        </ul>
      </section>

      {videos.length > 0 && (
        <section className="section" id="videos" aria-labelledby="videos-title">
          <div className="section-head"><div><Eyebrow>{videoHead.eyebrow}</Eyebrow><h2 className="h2" id="videos-title">{videoHead.title}</h2></div></div>
          <ul className={videos.length === 4 ? 'reels reels--four' : 'reels'}>
            {videos.map((v, i) => (
              <li key={v._key || i} className="reveal" style={delay(i)}>
                <button className="work-card" type="button" {...playsVideo(v.video, [v.kicker, v.title].filter(Boolean).join(': '))}>
                  <PreviewVideo clip={v.video} className="work-media" width={540} />
                  <PlayBadge />
                  <CardText kicker={v.kicker} title={v.title} line={v.line} autoSize={false} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {engagements.length > 0 && (
        <section className="section" aria-labelledby="engagements-title" style={{ paddingTop: 0 }}>
          <div className="section-head"><div><Eyebrow>Recent engagements</Eyebrow><h2 className="h2" id="engagements-title">Where the message has gone</h2></div></div>
          <ul style={{ listStyle:'none', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(260px,100%),1fr))', gap:'var(--gutter)' }}>
            {engagements.map((e) => (
              <li key={e._id} className="panel" style={{ overflow:'hidden', background:'var(--card)' }}>
                {e.photo?.asset && <Img image={e.photo} aspect={4/3} widths={[500,800]} sizes="(max-width:700px) 100vw, 33vw" />}
                <div style={{ padding: 22 }}>
                  <p style={{ color:'var(--muted)', fontSize:13 }}>{[e.organiser, e.location].filter(Boolean).join(' · ')}</p>
                  <h3 style={{ marginTop:8, fontSize:20, lineHeight:1.2 }}>{e.title}</h3>
                  {e.description && <p style={{ marginTop:10, color:'var(--muted)', lineHeight:1.6 }}>{e.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section section--paper" id="testimonials" aria-labelledby="say-title">
          <div className="section-head"><div><Eyebrow>What people say</Eyebrow><h2 className="h2" id="say-title">Trusted by schools, parents and young people</h2></div></div>
          <ul className="quotes">
            {testimonials.map((t) => (
              <li key={t._id} className="quote-card">
                <p className="quote-text">“{String(t.quote || '').replace(/^[“"]|[”"]$/g, '')}”</p>
                <p className="quote-name">{t.name}</p>
                {t.role && <p className="quote-role">{t.role}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section" id="invite" aria-labelledby="invite-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>{invite.eyebrow || 'Speaking invitation'}</Eyebrow>
            <h2 className="h2" id="invite-title">{invite.title || 'Tell us about your event'}</h2>
            <p className="lede">{invite.text || 'Share a few details and the team will get back to you about availability, topics and fit.'}</p>
          </div>
          <div className="form-card">
            <FormShell kind="speakingInvitation" formName="Speaking invitation" submitLabel="Send invitation" contact={contact}>
              <ContactFields />
              <Field name="organisation" label="School / church / organisation" required full />
              <Field name="eventName" label="Event name" required />
              <Field name="eventDate" label="Event date" type="date" />
              <Field name="place" label="City / venue" />
              <Field name="audience" label="Audience" options={audiences} />
              <Field name="message" label="Topic or message" type="textarea" full placeholder="What would you like Oluwatosin to speak about? Roughly how many people?" />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
      <CtaBand cta={{ eyebrow:'More ways to work together', title:'Speaking is one door. There are more.', text:'Explore mentorship, books, the Purpose Conference, and partnerships.', primary:{ label:'Work with me', to:'/work-with-me' }, secondary:{ label:'Partner with us', to:'/partnership' } }} contact={contact} />
    </>
  )
}
