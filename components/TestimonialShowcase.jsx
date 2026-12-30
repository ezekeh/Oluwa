'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { imageUrl } from '@/lib/image'
import { ArrowRight } from './Icons'

const AUTO_MS = 6000

function initialsOf(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

export default function TestimonialShowcase({
  testimonials = [],
  variant = 'dark',
  eyebrow = 'Testimonials',
  id = 'testimonials',
  showShare = false,
  className = '',
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [cycleKey, setCycleKey] = useState(0)

  const safeIndex = index < testimonials.length ? index : 0
  const hasMultiple = testimonials.length > 1

  useEffect(() => {
    if (!hasMultiple || paused) return undefined
    const timer = setTimeout(() => {
      setIndex((i) => (i + 1) % testimonials.length)
      setCycleKey((k) => k + 1)
    }, AUTO_MS)
    return () => clearTimeout(timer)
  }, [hasMultiple, paused, safeIndex, cycleKey, testimonials.length])

  if (!testimonials.length) return null

  const current = testimonials[safeIndex]
  const quote = String(current.quote || '').trim().replace(/^[“"]+|[”"]+$/g, '')
  const videoHref =
    typeof current.videoUrl === 'string' && /^https?:\/\//i.test(current.videoUrl.trim())
      ? current.videoUrl.trim()
      : null

  return (
    <section
      className={`tshow tshow--${variant}${paused ? ' is-paused' : ''} ${className}`.trim()}
      id={id}
      aria-label={eyebrow}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false)
      }}
    >
      <div className="tshow-inner">
        <p className="tshow-eyebrow">
          <span className="tshow-dot" aria-hidden="true" />
          {eyebrow}
        </p>

        <div className="tshow-stage" key={`${current._id || safeIndex}-${cycleKey}`}>
          <blockquote className="tshow-quote" aria-live="polite">
            “{quote}”
          </blockquote>

          {videoHref && (
            <a className="tshow-video" href={videoHref} target="_blank" rel="noopener noreferrer">
              Watch video <ArrowRight />
            </a>
          )}
        </div>

        <div className="tshow-people" role="tablist" aria-label="Testimonials">
          {testimonials.map((t, i) => {
            const active = i === safeIndex
            const avatarSrc = t.photo?.asset ? imageUrl(t.photo, { width: 160, aspect: 1 }) : null
            return (
              <button
                key={t._id || i}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tshow-person${active ? ' is-active' : ''}`}
                onClick={() => {
                  setIndex(i)
                  setCycleKey((k) => k + 1)
                }}
              >
                <span className={`tshow-avatar${avatarSrc ? ' has-img' : ''}`}>
                  {avatarSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarSrc} width={64} height={64} alt={t.name || ''} loading="lazy" decoding="async" />
                  ) : (
                    <span aria-hidden="true">{initialsOf(t.name)}</span>
                  )}
                </span>
                <span className="tshow-name">{t.name}</span>
                {t.role && <span className="tshow-role">{t.role}</span>}
                {hasMultiple && active && (
                  <span className="tshow-progress" aria-hidden="true">
                    <span key={cycleKey} style={{ animationDuration: `${AUTO_MS}ms` }} />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {showShare && (
          <div className="tshow-foot">
            <Link href="/testimonials" prefetch={false} className="tshow-share">
              Share your story <ArrowRight />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
