'use client'
// The interactive parts of every page, in one place:
//  • video previews that load and play only while on screen
//  • the pop-up video player
//  • the card carousel arrows
//  • fade-in on scroll, and the 3D tilt on the new book's cover
//  • 'Book a session'-type buttons choosing the right option in the coaching form
// (The forms themselves live in components/Forms.jsx.)
// It runs again after every page change, because pages swap without a full reload.
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function SiteBehaviour() {
  const pathname = usePathname()

  useEffect(() => {
    window.__site = true
    const off = new AbortController()
    const on = (el, type, fn, opts) => el?.addEventListener(type, fn, { signal: off.signal, ...opts })
    const cleanups = []
    const $ = (s, root = document) => root.querySelector(s)
    const $$ = (s, root = document) => [...root.querySelectorAll(s)]
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData = !!navigator.connection?.saveData

    /* ── Video previews ── */
    const pageLoaded = new Promise((res) => {
      if (document.readyState === 'complete') res()
      else on(window, 'load', res, { once: true })
    })
    const videos = $$('video[data-src]')
    const held = new Set() // previews paused while the pop-up plays
    const start = (v) => {
      if (reduceMotion || saveData || held.has(v)) return
      const go = () => {
        if (off.signal.aborted) return
        if (!v.getAttribute('src')) v.src = v.dataset.src
        v.muted = true
        v.play().catch(() => {})
      }
      if (v.hasAttribute('data-after-load')) pageLoaded.then(() => setTimeout(go, 300))
      else go()
    }
    if ('IntersectionObserver' in window) {
      const posters = new IntersectionObserver(
        (entries) =>
          entries.forEach(({ target: v, isIntersecting }) => {
            if (!isIntersecting) return
            if (!v.poster && v.dataset.poster) v.poster = v.dataset.poster
            posters.unobserve(v)
          }),
        { rootMargin: '600px 0px' },
      )
      const players = new IntersectionObserver(
        (entries) =>
          entries.forEach(({ target: v, isIntersecting }) => {
            v._visible = isIntersecting
            if (isIntersecting) start(v)
            else if (!v.paused) v.pause()
          }),
        { threshold: 0.35 },
      )
      videos.forEach((v) => {
        posters.observe(v)
        players.observe(v)
      })
      cleanups.push(() => posters.disconnect(), () => players.disconnect())
    } else {
      videos.forEach((v) => {
        if (v.dataset.poster) v.poster = v.dataset.poster
        start(v)
      })
    }

    /* ── Pop-up video player: anything with data-video="…" opens it ── */
    const dialog = $('dialog.lightbox')
    const full = dialog && $('video', dialog)
    if (dialog && full) {
      const close = () => dialog.open && dialog.close()
      on($('.lightbox-close', dialog), 'click', close)
      on(dialog, 'click', (e) => e.target === dialog && close())
      // The player takes the video's own shape (portrait phone video or landscape).
      // Normally the server has already written the shape into the button (data-ratio).
      // If it couldn't, a tiny still of the video (about 1 KB) is fetched once the page has
      // loaded and measured instead. The video itself confirms the shape when it loads.
      let fallback
      let videoKnowsShape = false
      const shapes = new Map()
      const measure = (btn) =>
        new Promise((done) => {
          const url = btn.dataset.shape
          if (!url) return done(null)
          if (shapes.has(url)) return done(shapes.get(url))
          const still = new Image()
          still.onload = () => {
            shapes.set(url, [still.naturalWidth, still.naturalHeight])
            done(shapes.get(url))
          }
          still.onerror = () => done(null)
          still.src = url
        })
      pageLoaded.then(() => setTimeout(() => !off.signal.aborted && $$('[data-video]:not([data-ratio])').forEach(measure), 1200))
      const setShape = (w, h) => {
        if (w && h) dialog.style.setProperty('--r', `${w} / ${h}`)
        dialog.classList.add('is-ready')
        clearTimeout(fallback)
      }
      on(full, 'loadedmetadata', () => {
        videoKnowsShape = true
        setShape(full.videoWidth, full.videoHeight)
      })
      on(dialog, 'close', () => {
        full.pause()
        full.removeAttribute('src')
        full.load()
        clearTimeout(fallback)
        dialog.classList.remove('is-ready')
        held.forEach((v) => {
          held.delete(v)
          if (v._visible) start(v)
        })
      })
      $$('[data-video]').forEach((btn) =>
        on(btn, 'click', (e) => {
          e.preventDefault()
          dialog.setAttribute('aria-label', btn.dataset.title || 'Video')
          dialog.classList.remove('is-ready')
          dialog.style.removeProperty('--r')
          videoKnowsShape = false
          const known = btn.dataset.ratio ? btn.dataset.ratio.split('/').map(Number) : shapes.get(btn.dataset.shape)
          if (known) setShape(...known)
          else {
            measure(btn).then((s) => s && dialog.open && !videoKnowsShape && setShape(...s))
            fallback = setTimeout(() => setShape(), 4000) // show it anyway on a very slow connection
          }
          full.poster = btn.dataset.poster || ''
          full.src = btn.dataset.video
          videos.forEach((v) => {
            if (!v.paused) {
              v.pause()
              held.add(v)
            }
          })
          dialog.showModal()
          full.play().catch(() => {})
        }),
      )
      cleanups.push(close)
    }

    /* ── Carousels: [data-carousel] with a .work-track and prev/next buttons ── */
    $$('[data-carousel]').forEach((root) => {
      const track = $('.work-track', root)
      const prev = $('[data-scroll="prev"]', root)
      const next = $('[data-scroll="next"]', root)
      if (!track || !prev || !next || !$('li', track)) return
      const pageStep = () => {
        const styles = getComputedStyle(track)
        const step = $('li', track).getBoundingClientRect().width + (parseFloat(styles.columnGap) || 0)
        const visible = track.clientWidth - parseFloat(styles.paddingLeft)
        return Math.max(1, Math.floor(visible / step)) * step
      }
      const update = () => {
        prev.disabled = track.scrollLeft <= 2
        next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2
      }
      const go = (dir) => track.scrollBy({ left: dir * pageStep(), behavior: reduceMotion ? 'auto' : 'smooth' })
      on(prev, 'click', () => go(-1))
      on(next, 'click', () => go(1))
      on(track, 'scroll', update, { passive: true })
      on(window, 'resize', update)
      update()
    })

    /* ── Fade in on scroll ── */
    const reveals = $$('.reveal:not(.is-in)')
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting) {
              target.classList.add('is-in')
              io.unobserve(target)
            }
          }),
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      )
      reveals.forEach((el) => io.observe(el))
      cleanups.push(() => io.disconnect())
    } else {
      reveals.forEach((el) => el.classList.add('is-in'))
    }

    /* ── 3D tilt on the new book's cover (mouse only) ── */
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      $$('[data-tilt]').forEach((el) => {
        const area = el.closest('[data-tilt-area]') || el
        on(area, 'pointermove', (e) => {
          const r = area.getBoundingClientRect()
          el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + 'deg')
          el.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - 0.5) * 10).toFixed(2) + 'deg')
        })
        on(area, 'pointerleave', () => {
          el.style.setProperty('--ry', '0deg')
          el.style.setProperty('--rx', '0deg')
        })
      })
    }

    /* ── "Apply now" / "Book a session" buttons pre-select the programme in the form ── */
    $$('[data-programme]').forEach((a) =>
      on(a, 'click', () => {
        const select = $('select[name="programme"]')
        if (!select || select.value === a.dataset.programme) return
        select.value = a.dataset.programme
        // Tell the form, so it shows the questions for that choice (components/MentorshipApply.jsx).
        select.dispatchEvent(new Event('change', { bubbles: true }))
      }),
    )

    return () => {
      off.abort()
      cleanups.forEach((fn) => fn())
    }
  }, [pathname])

  return null
}
