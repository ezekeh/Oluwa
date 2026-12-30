import { Eyebrow, PreviewVideo, SmartLink, playsVideo, delay } from './ui'
import { Stats } from './sections'
import { ArrowRight, Play } from './Icons'

const CLD_IMG = 'https://res.cloudinary.com/dytz7qmuv/image/upload'
const EMPOWER_PHOTO = 'v1798569740/WhatsApp_Image_2026-12-28_at_12.27.22_PM_yi4hpl.jpg'

const IMPACT_CLIPS = {
  conference: {
    url: 'https://res.cloudinary.com/dytz7qmuv/video/upload/v1797036219/instagram_1796923091732_720p_oojuen.mp4',
    previewStart: 0,
    previewLength: 10,
    focus: 24,
  },
  outreach: {
    url: 'https://res.cloudinary.com/dytz7qmuv/video/upload/v1798570571/Instagram_video_by_Oluwatosin_David-Sat___Teen_Coach___Mentor___Feb_12__2026_at_7_52_AM_UTC_c1hkvq.mp4',
    previewStart: 0,
    previewLength: 10,
    focus: 24,
  },
}

export default function PureAndSaneImpact({ stats, id = 'impact' }) {
  const photoUrl = `${CLD_IMG}/c_fill,g_face:center,ar_4:5,w_640,f_auto,q_auto/${EMPOWER_PHOTO}`
  const photoSet = [480, 640, 800].map((w) => `${CLD_IMG}/c_fill,g_face:center,ar_4:5,w_${w},f_auto,q_auto/${EMPOWER_PHOTO} ${w}w`).join(', ')

  return (
    <section className="section ps-impact" id={id} aria-labelledby={`${id}-title`}>
      <div className="ps-impact-head">
        <div>
          <Eyebrow dot>Pure &amp; Sane Impact Foundation</Eyebrow>
          <h2 className="h2" id={`${id}-title`} style={{ marginTop: 14 }}>
            Raising a generation that knows its worth
          </h2>
        </div>
        <div className="ps-impact-intro">
          <p className="lede">
            Founded in January 2023, Pure &amp; Sane Impact Foundation takes identity education, mentorship, and
            practical empowerment directly into secondary schools and communities—reaching teens ages 9–19 through
            outreaches, the annual Purpose Conference, and hands-on support.
          </p>
          <div className="actions" style={{ marginTop: 22 }}>
            <SmartLink href="/impact" className="btn">
              Explore our impact <ArrowRight />
            </SmartLink>
            <SmartLink href="/partnership" className="btn btn--ghost">
              Partner with us
            </SmartLink>
          </div>
        </div>
      </div>

      <div className="ps-impact-media">
        <button
          type="button"
          className="ps-card ps-card--video reveal"
          {...playsVideo(IMPACT_CLIPS.conference, 'Pure & Sane Impact — Purpose Conference')}
          aria-label="Play Purpose Conference video"
        >
          <PreviewVideo clip={IMPACT_CLIPS.conference} width={640} posterNow className="ps-media" />
          <span className="ps-play" aria-hidden="true"><Play /></span>
          <span className="ps-cap">
            <small>Annual gathering</small>
            <strong>Purpose Conference</strong>
          </span>
        </button>

        <figure className="ps-card reveal" style={delay(1)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            srcSet={photoSet}
            sizes="(max-width: 900px) 94vw, 31vw"
            width={640}
            height={800}
            loading="lazy"
            decoding="async"
            alt="Pure & Sane Impact Foundation presenting empowerment tools at Purpose Conference"
            className="ps-media"
            style={{ objectPosition: '50% 22%' }}
          />
          <figcaption className="ps-cap">
            <small>Practical support</small>
            <strong>Youth Empowerment</strong>
          </figcaption>
        </figure>

        <button
          type="button"
          className="ps-card ps-card--video reveal"
          style={delay(2)}
          {...playsVideo(IMPACT_CLIPS.outreach, 'Pure & Sane Impact — School Outreaches')}
          aria-label="Play School Outreaches video"
        >
          <PreviewVideo clip={IMPACT_CLIPS.outreach} width={640} posterNow className="ps-media" />
          <span className="ps-play" aria-hidden="true"><Play /></span>
          <span className="ps-cap">
            <small>In secondary schools</small>
            <strong>School Outreaches</strong>
          </span>
        </button>
      </div>

      {stats?.length > 0 && <Stats stats={stats} className="ps-impact-stats reveal" />}
    </section>
  )
}
