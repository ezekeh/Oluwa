// Finds every Cloudinary video in a page's content and asks Cloudinary for its shape
// (portrait phone video, landscape, square). The shape is written into the page, so the
// pop-up player opens at the right shape straight away, even on a slow connection.
//
// Each answer is cached for a day. If Cloudinary doesn't answer in time, the video simply
// has no shape here and the visitor's browser works it out instead (see SiteBehaviour.jsx).
import { infoSrc } from './video'

const ONE_DAY = 60 * 60 * 24
const WAIT_MS = 8000
const known = new Map() // info link -> "720 / 1280", kept while the server runs

async function lookUp(url) {
  if (known.has(url)) return known.get(url)
  try {
    const res = await Promise.race([
      fetch(url, { next: { revalidate: ONE_DAY } }),
      new Promise((resolve) => setTimeout(resolve, WAIT_MS).unref?.()),
    ])
    if (!res?.ok) return null
    const { input } = await res.json()
    if (!input?.width || !input?.height) return null
    const shape = `${input.width} / ${input.height}`
    known.set(url, shape)
    return shape
  } catch {
    return null // no shape: the browser will measure it
  }
}

export async function addVideoShapes(content) {
  const clips = []
  const walk = (value) => {
    if (Array.isArray(value)) return value.forEach(walk)
    if (!value || typeof value !== 'object') return
    if (value._type === 'videoClip' && infoSrc(value)) clips.push(value)
    Object.values(value).forEach(walk)
  }
  walk(content)
  await Promise.all(
    clips.map(async (clip) => {
      const shape = await lookUp(infoSrc(clip))
      if (shape) clip.shape = shape
    }),
  )
  return content
}
