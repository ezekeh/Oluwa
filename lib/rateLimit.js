export function visitorIp(req) {
  const forwarded = req.headers.get('x-forwarded-for') || ''
  return (forwarded.split(',')[0] || req.headers.get('x-real-ip') || 'local').trim().slice(0, 80)
}

// Shared rate limiting via Upstash Redis REST when configured (good for serverless),
// otherwise a per-instance in-memory fallback.
const TEN_MINUTES = 10 * 60 * 1000
const recent = new Map()

function memoryHit(key, limit) {
  const now = Date.now()
  const times = (recent.get(key) || []).filter((t) => now - t < TEN_MINUTES)
  if (times.length >= limit) return false
  times.push(now)
  recent.set(key, times)
  if (recent.size > 5000) for (const [k, v] of recent) if (!v.some((t) => now - t < TEN_MINUTES)) recent.delete(k)
  return true
}

async function upstashHit(key, limit) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['INCR', key],
      ['EXPIRE', key, 600],
    ]),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Upstash ${res.status}`)
  const [incr] = await res.json()
  return Number(incr.result) <= limit
}

export async function allowKey(key, limit) {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      return await upstashHit(`form:${key}`, limit)
    } catch (err) {
      console.error('[rate-limit] Upstash failed, falling back to memory:', err?.message || err)
    }
  }
  return memoryHit(key, limit)
}
