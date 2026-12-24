// Small Flutterwave wrapper (REST, no SDK needed).
// V4: FLUTTERWAVE_CLIENT_ID + FLUTTERWAVE_CLIENT_SECRET (OAuth2, f4bexperience.flutterwave.com).
// V3: FLUTTERWAVE_SECRET_KEY (api.flutterwave.com — required for hosted Checkout links).
import crypto from 'crypto'

const V3_BASE = 'https://api.flutterwave.com/v3'
const V4_BASE = 'https://f4bexperience.flutterwave.com'
const TOKEN_URL = 'https://idp.flutterwave.com/realms/flutterwave/protocol/openid-connect/token'
const FRIENDLY_AUTH_ERROR = 'Online payments are temporarily unavailable. Please order on WhatsApp instead.'

let tokenCache = null

function authError(reason) {
  console.error('[flutterwave] Provider authentication failed:', reason)
  return new Error(FRIENDLY_AUTH_ERROR)
}

async function oauthToken(forceRefresh = false) {
  const clientId = process.env.FLUTTERWAVE_CLIENT_ID
  const clientSecret = process.env.FLUTTERWAVE_CLIENT_SECRET
  if (!clientId || !clientSecret) return null
  if (!forceRefresh && tokenCache && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.value
  let res
  try {
    res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: 'client_credentials' }),
      cache: 'no-store',
    })
  } catch (err) {
    throw new Error(`Payment provider unreachable: ${err?.message || err}`)
  }
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.access_token) {
    throw authError(data?.error_description || data?.error || `OAuth token request failed (${res.status})`)
  }
  tokenCache = {
    value: data.access_token,
    expiresAt: Date.now() + Math.max(60, Number(data.expires_in) || 600) * 1000,
  }
  return tokenCache.value
}

function isAuthOrRoutingFailure(res, data) {
  const raw = String(data?.message || data?.error?.message || '')
  return (
    res.status === 401 ||
    res.status === 403 ||
    res.status === 404 ||
    /invalid authorization key|invalid secret key|unauthori[sz]ed|invalid client|invalid token|expired token/i.test(raw)
  )
}

async function fw(path, options = {}) {
  // Hosted Checkout (/payments) and v3 verification live on api.flutterwave.com/v3.
  // V4 OAuth2 endpoints live on f4bexperience.flutterwave.com.
  const v3Key = process.env.FLUTTERWAVE_SECRET_KEY
  const candidates = []
  if (v3Key) candidates.push({ host: V3_BASE, value: v3Key, isOAuth: false })
  const token = await oauthToken()
  if (token) candidates.push({ host: V4_BASE, value: token, isOAuth: true })

  let lastError
  for (const candidate of candidates) {
    let auth = candidate
    for (let attempt = 0; attempt < 2; attempt++) {
      let res
      try {
        res = await fetch(`${auth.host}${path}`, {
          ...options,
          headers: {
            Authorization: `Bearer ${auth.value}`,
            'Content-Type': 'application/json',
            ...(options.headers || {}),
          },
          cache: 'no-store',
        })
      } catch (err) {
        throw new Error(`Payment provider unreachable: ${err?.message || err}`)
      }
      const data = await res.json().catch(() => null)
      if (res.ok && data?.status === 'success') return data.data
      const raw = data?.message || data?.error?.message || `Payment provider error (${res.status})`
      if (isAuthOrRoutingFailure(res, data)) {
        // Never expose provider credential/config errors to buyers.
        lastError = authError(raw)
        if (auth.isOAuth && res.status === 401 && attempt === 0) {
          auth = { ...auth, value: await oauthToken(true) }
          continue
        }
        break
      }
      throw new Error(raw)
    }
  }
  throw lastError || authError('Flutterwave credentials are not set')
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
}

export function makeTxRef(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`.toUpperCase()
}

export function initiatePayment({ txRef, amount, email, name, phone, redirectUrl, title, meta }) {
  // Hosted Checkout is served by the v3 endpoint.
  if (!process.env.FLUTTERWAVE_SECRET_KEY) {
    throw authError('Hosted Checkout requires a valid V3 secret key')
  }
  return fw('/payments', {
    method: 'POST',
    body: JSON.stringify({
      tx_ref: txRef,
      amount,
      currency: 'NGN',
      redirect_url: redirectUrl,
      customer: { email, name: name || email, phonenumber: phone },
      customizations: { title: title || 'Oluwatosin David-Sat', description: title || 'Order', logo: `${siteUrl()}/icon.svg` },
      meta: { ...(meta || {}), tx_ref: txRef },
    }),
  })
}

export function getTransaction(id) {
  return fw(`/transactions/${encodeURIComponent(id)}/verify`)
}

export function verifyTransactionByRef(txRef) {
  return fw(`/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`)
}

export function verifyWebhookHash(req, rawBody) {
  const expected = process.env.FLUTTERWAVE_WEBHOOK_HASH
  if (!expected) return false
  // V4: HMAC-SHA256 of the raw request body, base64-encoded, in `flutterwave-signature`.
  const signature = req.headers.get('flutterwave-signature')
  if (signature && typeof rawBody === 'string') {
    const digest = crypto.createHmac('sha256', expected).update(rawBody).digest('base64')
    const a = Buffer.from(digest)
    const b = Buffer.from(signature)
    return a.length === b.length && crypto.timingSafeEqual(a, b)
  }
  // V3: shared secret in `verif-hash`.
  const hash = req.headers.get('verif-hash')
  const a = Buffer.from(hash || '')
  const b = Buffer.from(expected)
  return Boolean(hash) && a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function isSuccessfulPayment(data) {
  return data?.status === 'successful' || data?.status === 'succeeded' || data?.status === 'completed' || data?.status === 'paid'
}
