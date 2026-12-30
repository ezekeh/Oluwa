// How the website gets its words and pictures.
//
// With a Sanity project connected: ask Sanity. The answer is cached for 60 seconds,
// so a published change shows up on the live site within about a minute.
//
// Without one (or for anything not in Sanity yet): run the same query on the
// starter content in seed/content.js, so the site always has something to show.
import { createClient } from 'next-sanity'
import { parse, evaluate } from 'groq-js'
import { projectId, dataset, apiVersion, isConfigured } from '@/sanity/env'
import { documents as starterContent } from '@/seed/content'
import { addVideoShapes } from './videoShapes'

export const REVALIDATE_SECONDS = 60

const client = isConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: process.env.NODE_ENV === 'production', perspective: 'published' })
  : null

async function fromStarterContent(query, params) {
  const tree = parse(query, { params })
  const result = await evaluate(tree, { dataset: starterContent, params })
  return result.get()
}

// "CONTENT_PREVIEW=1 npm run dev": show a planned content update before it's written (see lib/contentPreview.js).
const PREVIEW = process.env.NODE_ENV === 'development' && process.env.CONTENT_PREVIEW === '1'

async function fetchContent(query, params) {
  if (!client) return fromStarterContent(query, params)

  let data
  try {
    data = PREVIEW
      ? await (await import('./contentPreview')).previewContent(query, params, client)
      : await client.fetch(
          query,
          params,
          process.env.NODE_ENV === 'production' ? { next: { revalidate: REVALIDATE_SECONDS } } : { cache: 'no-store' },
        )
  } catch (err) {
    console.warn(`[content] Sanity unreachable (${err?.message || err}), using starter content.`)
    return fromStarterContent(query, params)
  }
  const missing = Object.keys(data || {}).filter((k) => data[k] == null)
  if (!missing.length) return data

  // Something hasn't been created in Sanity yet: fill the gap with starter content.
  const starter = await fromStarterContent(query, params)
  for (const k of missing) data[k] = starter[k]
  console.warn(`[content] Not found in Sanity, using starter content for: ${missing.join(', ')}. Run "npm run seed" once.`)
  return data
}

export async function getContent(query, params = {}) {
  // A copy, so the shared starter content is never changed by what's added below.
  const data = structuredClone(await fetchContent(query, params))
  return addVideoShapes(data) // lets the video pop-up open at the right shape straight away
}
