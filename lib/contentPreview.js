// Local preview of a planned content update (lib/contentUpdate.js), before it is written to Sanity.
// Only runs with "CONTENT_PREVIEW=1 npm run dev"; the live site never uses it.
// It reads the published content once, applies the planned changes to a copy in memory,
// and answers each page's query from that copy. Nothing is written anywhere.
import { parse, evaluate } from 'groq-js'
import { applyChanges } from './contentUpdate'

let cache = null // { at, docs }

async function previewDocs(client) {
  if (cache && Date.now() - cache.at < 30_000) return cache.docs
  const docs = await client.fetch(
    '*[!(_id in path("drafts.**")) && !string::startsWith(_type, "submission") && !string::startsWith(_type, "sanity.") && !string::startsWith(_type, "system.")]',
    {},
    { cache: 'no-store' },
  )
  cache = { at: Date.now(), docs: applyChanges(docs) }
  return cache.docs
}

export async function previewContent(query, params, client) {
  const dataset = await previewDocs(client)
  const result = await evaluate(parse(query, { params }), { dataset, params })
  return result.get()
}
