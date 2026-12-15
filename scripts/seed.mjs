// One-time setup: copies the starter content (seed/content.js) and photos (public/seed)
// into your Sanity project, so the editor opens with every page already filled in.
//
//   npm run seed           → adds anything that's missing; never overwrites edits
//   npm run seed:replace   → overwrites the pages with the starter content (careful!)
//   npm run seed:dry       → shows what would happen, changes nothing
//
// "npm run seed" needs you to be logged in once with:  npx sanity login
//
// Or, without logging in: "npm run seed:token" uses the website's SANITY_WRITE_TOKEN from
// .env.local (or a token you set for one command: $env:SANITY_API_WRITE_TOKEN="sk...").
// Never put a token in a file that goes to GitHub (.env.local is kept out of GitHub).
import { createReadStream, existsSync } from 'node:fs'
import path from 'node:path'
import { documents } from '../seed/content.js'

const args = process.argv.slice(2)
const DRY = args.includes('--dry')
const REPLACE = args.includes('--replace')
const SEED_DIR = path.join(process.cwd(), 'public', 'seed')
const STARTER_IMAGE = /^image-([^-]+)-(\d+)x(\d+)-(\w+)$/

// Find every starter photo the content points to.
function imageRefs(node, found = new Set()) {
  if (Array.isArray(node)) node.forEach((n) => imageRefs(n, found))
  else if (node && typeof node === 'object') {
    if (node._type === 'reference' && STARTER_IMAGE.test(node._ref || '')) found.add(node._ref)
    Object.values(node).forEach((v) => imageRefs(v, found))
  }
  return found
}

// Swap starter photo names for the real uploaded ones.
function swapRefs(node, map) {
  if (Array.isArray(node)) return node.map((n) => swapRefs(n, map))
  if (node && typeof node === 'object') {
    const copy = Object.fromEntries(Object.entries(node).map(([k, v]) => [k, swapRefs(v, map)]))
    if (copy._type === 'reference' && map.has(copy._ref)) copy._ref = map.get(copy._ref)
    return copy
  }
  return node
}

const photos = [...imageRefs(documents)].map((ref) => {
  const [, id, , , ext] = ref.match(STARTER_IMAGE)
  return { ref, file: path.join(SEED_DIR, `${id}.${ext}`) }
})
const missing = photos.filter((p) => !existsSync(p.file))
if (missing.length) {
  console.error('These photos are missing from public/seed:\n' + missing.map((p) => '  ' + p.file).join('\n'))
  process.exit(1)
}

console.log(`${documents.length} documents and ${photos.length} photos to copy into Sanity.`)
if (DRY) {
  documents.forEach((d) => console.log(`  • ${d._type.padEnd(13)} ${d._id}`))
  photos.forEach((p) => console.log(`  • photo         ${path.basename(p.file)}`))
  console.log('\nDry run: nothing was changed.')
  process.exit(0)
}

async function connect() {
  // Read .env.local first: it holds the project ID, and maybe the website's SANITY_WRITE_TOKEN.
  const { default: nextEnv } = await import('@next/env')
  nextEnv.loadEnvConfig(process.cwd())
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_WRITE_TOKEN
  if (!token) {
    const { getCliClient } = await import('sanity/cli')
    return getCliClient({ apiVersion: '2025-10-01' })
  }
  // Token mode: use the token instead of a login.
  const { createClient } = await import('next-sanity')
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  if (!projectId) {
    console.error('Add NEXT_PUBLIC_SANITY_PROJECT_ID to .env.local first.')
    process.exit(1)
  }
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
  return createClient({ projectId, dataset, token, apiVersion: '2025-10-01', useCdn: false })
}

const client = await connect()
const { projectId, dataset } = client.config()
console.log(`Project ${projectId}, dataset "${dataset}"${REPLACE ? ' (replacing existing pages)' : ''}\n`)

const existing = new Set(await client.fetch('*[_id in $ids]._id', { ids: documents.map((d) => d._id) }))
const toWrite = REPLACE ? documents : documents.filter((d) => !existing.has(d._id))
if (!toWrite.length) {
  console.log('Everything is already in Sanity. Nothing to do. (Use "npm run seed:replace" to start over.)')
  process.exit(0)
}

// Upload only the photos the new documents need. (Sanity skips files it already has.)
const needed = imageRefs(toWrite)
const map = new Map()
for (const p of photos.filter((p) => needed.has(p.ref))) {
  process.stdout.write(`Uploading ${path.basename(p.file)}… `)
  const asset = await client.assets.upload('image', createReadStream(p.file), { filename: path.basename(p.file) })
  map.set(p.ref, asset._id)
  console.log('done')
}

const tx = client.transaction()
for (const doc of swapRefs(toWrite, map)) (REPLACE ? tx.createOrReplace(doc) : tx.createIfNotExists(doc))
await tx.commit()

console.log(`\nAdded ${toWrite.length} documents:`)
toWrite.forEach((d) => console.log(`  ✓ ${d._id}`))
const skipped = documents.filter((d) => !toWrite.includes(d))
if (skipped.length) console.log(`Left alone (already there): ${skipped.map((d) => d._id).join(', ')}`)
console.log('\nOpen /studio on the website to start editing.')
