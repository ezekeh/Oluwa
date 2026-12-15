// Videos live on Cloudinary. Editors paste the normal Cloudinary link;
// this file turns it into a light, silent preview clip and a still "poster" image,
// by adding instructions to the link (start time, length, width, quality).

const CLOUDINARY = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/(?:video|image)\/upload\/)(.+)$/
const TRANSFORM = /^[a-z]{1,4}_[^/]*$/ // e.g. "so_6,du_10,w_540" (instructions someone already added)

function parse(url) {
  const m = typeof url === 'string' && url.match(CLOUDINARY)
  if (!m) return null
  const parts = m[2].split('/')
  // Drop any instructions already in the pasted link, so ours aren't doubled up.
  while (parts.length > 1 && TRANSFORM.test(parts[0]) && !/^v\d+$/.test(parts[0])) parts.shift()
  const path = parts.join('/')
  const dot = path.lastIndexOf('.')
  const ext = dot > -1 ? path.slice(dot + 1).toLowerCase() : ''
  return { base: m[1], stem: dot > -1 ? path.slice(0, dot) : path, isGif: ext === 'gif' }
}

const secs = (n) => Math.max(0, Math.round(Number(n) || 0))

// The silent looping preview shown in cards.
export function previewSrc(clip, width = 540) {
  const c = parse(clip?.url)
  if (!c) return clip?.url || null
  if (c.isGif) return `${c.base}f_mp4,w_${width},c_limit,q_auto,ac_none/${c.stem}.mp4`
  const start = secs(clip.previewStart)
  const length = secs(clip.previewLength)
  const t = [start ? `so_${start}` : null, length ? `du_${length}` : null, `w_${width}`, 'c_limit', 'q_auto:eco', 'ac_none']
  return `${c.base}${t.filter(Boolean).join(',')}/${c.stem}.mp4`
}

// A still frame from the preview's first second, shown until the video plays.
export function posterSrc(clip, width = 540) {
  const c = parse(clip?.url)
  if (!c) return undefined
  if (c.isGif) return `${c.base}pg_1,w_${width},c_limit,q_auto,f_auto/${c.stem}.jpg`
  return `${c.base}so_${secs(clip.previewStart)},w_${width},c_limit,q_auto,f_auto/${c.stem}.jpg`
}

// A tiny request that makes Cloudinary answer with the video's width and height as data
// (not a picture). The server uses it so the pop-up player opens at the right shape.
export function infoSrc(clip) {
  const c = parse(clip?.url)
  if (!c) return null
  return `${c.base}${c.isGif ? 'pg_1' : 'so_0'},w_48,c_limit,fl_getinfo/${c.stem}.jpg`
}

// The full video (with sound) that opens when someone clicks play.
export function fullSrc(clip) {
  const c = parse(clip?.url)
  if (c?.isGif) return `${c.base}f_mp4,q_auto/${c.stem}.mp4`
  return clip?.url || null
}

// Which part of the frame stays in view when the video is cropped to fit a card.
export const focusStyle = (clip) =>
  clip?.focus != null ? { objectPosition: `50% ${clip.focus}%` } : undefined

export const zoomStyle = (clip) =>
  clip?.zoom && clip.zoom > 1
    ? { transform: `scale(${clip.zoom})`, transformOrigin: `50% ${clip.focus ?? 50}%` }
    : undefined
