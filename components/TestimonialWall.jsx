'use client'
import { useState } from 'react'
import TestimonialShowcase from './TestimonialShowcase'
import { TOPIC_LABELS } from './TestimonialCard'

const ORDER = ['mentorship', 'speaking', 'conference', 'books', 'general']

export default function TestimonialWall({ testimonials = [] }) {
  const [active, setActive] = useState('all')
  if (!testimonials.length) return null

  const available = ORDER.filter((key) => testimonials.some((t) => t.relatesTo === key))
  const visible = active === 'all' ? testimonials : testimonials.filter((t) => t.relatesTo === active)

  return (
    <div className="twall" id="stories">
      {available.length > 1 && (
        <div className="twall-filters twall-filters--center" role="group" aria-label="Filter stories by topic">
          <button
            type="button"
            className={`twall-pill${active === 'all' ? ' is-active' : ''}`}
            aria-pressed={active === 'all'}
            onClick={() => setActive('all')}
          >
            All ({testimonials.length})
          </button>
          {available.map((key) => (
            <button
              key={key}
              type="button"
              className={`twall-pill${active === key ? ' is-active' : ''}`}
              aria-pressed={active === key}
              onClick={() => setActive(key)}
            >
              {TOPIC_LABELS[key] || key}
            </button>
          ))}
        </div>
      )}

      <TestimonialShowcase
        testimonials={visible}
        variant="light"
        eyebrow="Testimonials"
        id="testimonials-showcase"
        className="twall-showcase"
      />
    </div>
  )
}
