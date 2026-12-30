// Writes the December 2026 content update (lib/contentUpdate.js) to Sanity.
//
//   node scripts/content-update.mjs           → shows what would change, writes nothing
//   node scripts/content-update.mjs --apply   → backs up the documents, then writes the changes
//
// Uses SANITY_WRITE_TOKEN from .env.local. Each field is only changed if it still holds the
// old text (or is still empty), so anything edited in the Studio since is left alone.
// Unpublished drafts of the same pages get the same changes, so publishing one later can't undo them.
// New photos are uploaded first; nothing is changed if an upload doesn't come back as expected.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { CHANGES, CREATE, UPLOADS, check, getAt } from '../lib/contentUpdate.js'

const APPLY = process.argv.includes('--apply')

const { default: nextEnv } = await import('@next/env')
nextEnv.loadEnvConfig(process.cwd())
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_WRITE_TOKEN
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
if (!token || !projectId) {
  console.error('Needs NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_WRITE_TOKEN in .env.local.')
  process.exit(1)
}
const { createClient } = await import('@sanity/client')
const client = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2025-10-01',
  token,
  useCdn: false,
  perspective: 'raw',
})

// Sanity names an uploaded image after the SHA-1 of its file ("image-<sha1>-<width>x<height>-jpg"),
// so the name each new photo will get is known before uploading. Use it in the changes.
const uploads = Object.entries(UPLOADS).map(([local, file]) => {
  const buf = fs.readFileSync(path.join(process.cwd(), file))
  const [, , size, ext] = local.split('-')
  return { local, file, buf, ref: `image-${crypto.createHash('sha1').update(buf).digest('hex')}-${size}-${ext}` }
})
const toSanityRef = (v) =>
  Array.isArray(v) ? v.map(toSanityRef)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === '_ref' ? uploads.find((u) => u.local === x)?.ref ?? x : toSanityRef(x)]))
  : v
for (const c of CHANGES) c.value = toSanityRef(c.value)

const ids = [...new Set([...CHANGES.map((c) => c.id), ...CREATE.map((d) => d._id)])]
const fetchDocs = async () => {
  const docs = await client.fetch('*[_id in $all]', { all: [...ids, ...ids.map((id) => `drafts.${id}`)] })
  return new Map(docs.map((d) => [d._id, d]))
}
const docs = await fetchDocs()

// Work out what each change would do, on the published page and on its draft if there is one.
const plan = []
for (const c of CHANGES) {
  for (const id of [c.id, `drafts.${c.id}`]) {
    const doc = docs.get(id)
    if (!doc && id.startsWith('drafts.')) continue
    plan.push({ ...c, target: id, ...check(c, doc) })
  }
}
const creates = CREATE.map((d) => ({ doc: d, action: docs.has(d._id) ? 'done' : 'apply' }))

const photoName = (v) => uploads.find((u) => u.ref === v.asset._ref)?.file ?? `current photo, ${v.asset._ref.split('-')[2]}`
const show = (v) => (v?.asset?._ref ? `[${photoName(v)}]` : typeof v === 'string' ? `"${v.length > 70 ? v.slice(0, 67) + '…' : v}"` : Array.isArray(v) ? `[${v.length} items]` : v && typeof v === 'object' ? (v.label ? `"${v.label}" → ${v.to}` : '{ new section }') : String(v))
console.log(`Project ${projectId}, dataset "${client.config().dataset}"\n`)
for (const p of plan) {
  const mark = p.action === 'apply' ? '✎' : p.action === 'done' ? '✓' : '–'
  console.log(`${mark} ${p.target}  ${p.path}`)
  const old = getAt(docs.get(p.target), p.path)
  if (p.action === 'apply' && typeof old === 'string' && typeof p.value === 'string' && old.length > 70) {
    // Long text: show only the part that changes.
    let i = 0
    while (old[i] === p.value[i]) i++
    const from = Math.max(0, i - 25)
    console.log(`     "…${old.slice(from)}"\n  →  "…${p.value.slice(from)}"`)
  } else if (p.action === 'apply') console.log(`     ${p.ifEmpty ? '(new) ' : show(old) + '  →  '}${show(p.value)}`)
  else console.log(`     ${p.action === 'done' ? 'already done' : 'skipped: ' + p.why}`)
}
for (const c of creates) console.log(`${c.action === 'apply' ? '✚ create' : '✓ exists'} ${c.doc._id}`)

const todo = plan.filter((p) => p.action === 'apply')
const toCreate = creates.filter((c) => c.action === 'apply')
console.log(`\n${todo.length} field changes, ${toCreate.length} new documents, ${plan.filter((p) => p.action === 'skip').length} skipped.`)
if (!APPLY) {
  console.log('Nothing was written. Run with --apply to write these changes.')
  process.exit(0)
}
if (!todo.length && !toCreate.length) process.exit(0)

// Back up every document this touches, published and draft, before writing.
const backupDir = path.join(process.cwd(), 'content-backups')
fs.mkdirSync(backupDir, { recursive: true })
const backupFile = path.join(backupDir, `${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
const touched = [...new Set(todo.map((p) => p.target))].map((id) => docs.get(id))
fs.writeFileSync(backupFile, JSON.stringify(touched, null, 2))
console.log(`\nBackup saved: ${path.relative(process.cwd(), backupFile)}`)

// Upload the new photos the changes use. An upload of the same file again is harmless.
for (const u of uploads.filter((u) => todo.some((p) => JSON.stringify(p.value).includes(u.ref)))) {
  const asset = await client.assets.upload('image', u.buf, { filename: path.basename(u.file) })
  if (asset._id !== u.ref) {
    console.error(`\n${u.file} was uploaded as ${asset._id}, not ${u.ref} as expected. No page was changed.`)
    process.exit(1)
  }
  console.log(`Uploaded ${u.file}`)
}

// One transaction: every page is patched only if nobody saved it in the meantime.
const tx = client.transaction()
const byTarget = Map.groupBy(todo, (p) => p.target)
for (const [id, changes] of byTarget) {
  tx.patch(id, (patch) => patch.ifRevisionId(docs.get(id)._rev).set(Object.fromEntries(changes.map((c) => [c.path, c.value]))))
}
for (const c of toCreate) tx.createIfNotExists(c.doc)
await tx.commit({ visibility: 'sync' })

// Check the result.
const after = await fetchDocs()
const failed = todo.filter((p) => check(p, after.get(p.target)).action !== 'done')
console.log(failed.length ? `\n${failed.length} changes did not stick:\n${failed.map((p) => `  ${p.target} ${p.path}`).join('\n')}` : `\nAll ${todo.length} changes are live${toCreate.length ? `, and ${toCreate.map((c) => c.doc._id).join(', ')} was created` : ''}.`)
