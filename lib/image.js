// Photos are uploaded in the editor and stored by Sanity. Sanity's image server can
// resize and crop on the fly, so each visitor downloads a size that fits their screen,
// in the lightest format their browser supports (AVIF or WebP).
import { createImageUrlBuilder } from '@sanity/image-url'
import { projectId, dataset } from '@/sanity/env'

const builder = projectId ? createImageUrlBuilder({ projectId, dataset }) : null

// "image-<id>-<width>x<height>-<format>" is how Sanity names every uploaded image.
const REF = /^image-([^-]+)-(\d+)x(\d+)-(\w+)$/
const parseRef = (image) => {
  const m = image?.asset?._ref?.match(REF)
  return m ? { id: m[1], width: +m[2], height: +m[3], ext: m[4] } : null
}

// Starter photos (before anything is uploaded) live in /public/seed and aren't resized.
const isStarter = (ref) => !/^[a-f0-9]{40}$/.test(ref.id)

export function imageSize(image) {
  const ref = parseRef(image)
  return ref ? { width: ref.width, height: ref.height } : { width: 1200, height: 800 }
}

export function imageUrl(image, { width, aspect, quality = 72 } = {}) {
  const ref = parseRef(image)
  if (!ref) return null
  if (isStarter(ref) || !builder) return `/seed/${ref.id}.${ref.ext}`
  let b = builder.image(image).auto('format').quality(quality)
  if (width) b = b.width(width)
  if (width && aspect) b = b.height(Math.round(width / aspect)).fit('crop')
  else b = b.fit('max')
  return b.url()
}

export function imageSrcSet(image, widths, opts = {}) {
  const ref = parseRef(image)
  if (!ref || isStarter(ref) || !builder) return undefined
  // Never ask for an image wider than the original upload.
  const usable = [...new Set(widths.map((w) => Math.min(w, ref.width)))]
  return usable.map((w) => `${imageUrl(image, { ...opts, width: w })} ${w}w`).join(', ')
}

// The editor's "hotspot" (the part of the photo that must stay visible),
// expressed as a CSS object-position, relative to any crop the editor made.
export function hotspotPosition(image, fallback) {
  const h = image?.hotspot
  if (!h) return fallback
  const c = image.crop || { left: 0, right: 0, top: 0, bottom: 0 }
  const x = (h.x - c.left) / (1 - c.left - c.right || 1)
  const y = (h.y - c.top) / (1 - c.top - c.bottom || 1)
  const pct = (v) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`
  return `${pct(x)} ${pct(y)}`
}

// When an image is already cut to the right shape by Sanity, the hotspot is
// handled there. Starter photos aren't cut, so they still need the hotspot in CSS.
export function needsCssFocus(image) {
  const ref = parseRef(image)
  return !ref || isStarter(ref) || !builder
}
