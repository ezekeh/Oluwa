import { Img } from './ui'
import { ArrowRight } from './Icons'

export const TOPIC_LABELS = {
  mentorship: 'Mentorship',
  speaking: 'Speaking',
  conference: 'Purpose Conference',
  books: 'Books',
  general: 'Community',
}

function initialsOf(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

export default function TestimonialCard({ testimonial: t, variant = 'light', showTopic = false, className = '', style }) {
  if (!t) return null
  const quote = String(t.quote || '').trim().replace(/^[“"]+|[”"]+$/g, '')
  const topic = showTopic && t.relatesTo ? TOPIC_LABELS[t.relatesTo] : null
  const videoHref = typeof t.videoUrl === 'string' && /^https?:\/\//i.test(t.videoUrl.trim()) ? t.videoUrl.trim() : null

  return (
    <li className={`tcard tcard--${variant} ${className}`.trim()} style={style}>
      {topic && <span className="tcard-topic">{topic}</span>}
      <p className="tcard-quote">“{quote}”</p>
      {videoHref && (
        <a className="tcard-video" href={videoHref} target="_blank" rel="noopener noreferrer">
          Watch video <ArrowRight />
        </a>
      )}
      <div className="tcard-author">
        {t.photo?.asset ? (
          <span className="tcard-avatar tcard-avatar--img">
            <Img image={t.photo} aspect={1} widths={[120, 200]} sizes="52px" alt={t.name || ''} />
          </span>
        ) : (
          <span className="tcard-avatar" aria-hidden="true">{initialsOf(t.name)}</span>
        )}
        <div className="tcard-meta">
          <p className="tcard-name">{t.name}</p>
          {t.role && <p className="tcard-role">{t.role}</p>}
        </div>
      </div>
    </li>
  )
}
