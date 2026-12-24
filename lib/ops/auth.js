export function authorized(req, ...secrets) {
  const allowed = secrets.filter(Boolean)
  if (!allowed.length) return false
  const header = req.headers.get('authorization') || ''
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  const query = new URL(req.url).searchParams.get('secret') || ''
  return allowed.includes(bearer) || (query && allowed.includes(query))
}
