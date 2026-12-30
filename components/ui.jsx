// Small building blocks shared by every page: links, buttons, photos, videos, rich text.
import Link from 'next/link'
import { PortableText } from '@portabletext/react'
import { hrefOf } from '@/lib/links'
import { imageUrl, imageSrcSet, imageSize, hotspotPosition, needsCssFocus } from '@/lib/image'
import { previewSrc, posterSrc, fullSrc, focusStyle, zoomStyle } from '@/lib/video'
import { ArrowRight } from './Icons'

/** A link that uses fast in-site navigation for our own pages, and opens other sites in a new tab. */
export function SmartLink({ href, children, prefetch = false, ...rest }) {
  if (!href) return null
  if (href.startsWith('/') && !href.startsWith('//')) {
    return <Link href={href} prefetch={prefetch} {...rest}>{children}</Link>
  }
  const external = /^https?:/.test(href)
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})} {...rest}>
      {children}
    </a>
  )
}

/** A button from the editor ({ label, to, url }). Hidden if it has no text or destination.
 *  arrow: true for a → after the text, or any icon to put there instead. */
export function Btn({ link, contact, className = 'btn', arrow = false, icon = null, ...rest }) {
  const href = hrefOf(link, contact)
  if (!href || !link?.label) return null
  return (
    <SmartLink href={href} className={className} {...rest}>
      {icon}
      {link.label}
      {arrow === true ? <ArrowRight /> : arrow || null}
    </SmartLink>
  )
}

/** Plain text that may contain line breaks typed with Enter. */
export const Lines = ({ text }) =>
  String(text || '')
    .split('\n')
    .filter((l) => l.trim())
    .flatMap((l, i) => [i ? ' ' : null, <span key={i}>{l.trim()}</span>])

/** Rich text from the editor: paragraphs, bold, italic, links. */
const richComponents = {
  marks: {
    em: ({ children }) => <em className="serif">{children}</em>,
    link: ({ value, children }) => <SmartLink href={value?.href}>{children}</SmartLink>,
  },
}
export const RichText = ({ value }) => (Array.isArray(value) ? <PortableText value={value} components={richComponents} /> : null)

/**
 * A photo from Sanity, in several sizes so each screen downloads only what it needs.
 * aspect: cut the photo to this shape (width ÷ height) around the editor's hotspot.
 */
export function Img({ image, widths = [480, 720, 960, 1280], sizes = '100vw', aspect, priority = false, alt, style, ...rest }) {
  if (!image?.asset) return null
  const middle = widths[Math.min(widths.length - 1, Math.floor(widths.length / 2))]
  const srcSet = imageSrcSet(image, widths, { aspect })
  const dims = aspect ? { width: 1000, height: Math.round(1000 / aspect) } : imageSize(image)
  const position = aspect && !needsCssFocus(image) ? undefined : hotspotPosition(image)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl(image, { width: middle, aspect })}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={dims.width}
      height={dims.height}
      alt={alt ?? image.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      style={position ? { objectPosition: position, ...style } : style}
      {...rest}
    />
  )
}

/**
 * A silent looping preview of a Cloudinary video. It downloads only when it scrolls into
 * view (see SiteBehaviour), so pages with many videos still load fast.
 */
export function PreviewVideo({ clip, width = 540, className, afterLoad = false, posterNow = false, style }) {
  if (!clip?.url) return null
  const poster = posterSrc(clip, width)
  return (
    <video
      className={className}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      poster={posterNow ? poster : undefined}
      data-poster={posterNow ? undefined : poster}
      data-src={previewSrc(clip, width)}
      data-after-load={afterLoad ? '' : undefined}
      style={{ ...focusStyle(clip), ...zoomStyle(clip), ...style }}
    />
  )
}

/** A card's picture: a video preview or a photo. */
export function Media({ media, className, videoWidth = 540, sizes, aspect }) {
  if (media?.kind === 'image') return <Img image={media.image} className={className} sizes={sizes} aspect={aspect} widths={[480, 720, 960]} />
  return <PreviewVideo clip={media?.video} className={className} width={videoWidth} />
}

/** Props that make any element open the full video in the pop-up player when clicked. */
export const playsVideo = (clip, title) =>
  clip?.url
    ? {
        'data-video': fullSrc(clip),
        'data-poster': posterSrc(clip, 1080),
        'data-ratio': clip.shape, // the video's shape, looked up by the server (lib/videoShapes.js)
        'data-shape': posterSrc(clip, 48), // backup: a tiny still the browser can measure instead
        'data-title': title || 'Video',
        'aria-haspopup': 'dialog',
      }
    : {}

/** The eyebrow label: small text above a headline. */
export const Eyebrow = ({ children, className = '', dot, style }) =>
  children ? (
    <p className={`eyebrow ${className}`.trim()} style={style}>
      {dot && <span className={`dot ${dot === 'sun' ? 'dot--sun' : ''}`.trim()} aria-hidden="true" />}
      {children}
    </p>
  ) : null

/** Delay for staggered fade-ins: reveal(2) → { '--d': '.16s' } */
export const delay = (i, step = 0.08) => (i ? { '--d': `${+(i * step).toFixed(2)}s` } : undefined)
