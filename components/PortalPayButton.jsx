'use client'
import { useState } from 'react'

export function PortalPayButton({ token, index, label }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pay = async () => {
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/portal/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, installmentIndex: index }),
      })
      const data = await res.json()
      if (data?.ok && data.checkoutUrl) window.location.href = data.checkoutUrl
      else setError(data?.error || 'Could not start payment. Please try again.')
    } catch {
      setError('Could not start payment. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div>
      <button className="btn btn--sun" type="button" onClick={pay} disabled={busy}>
        {busy ? 'Starting payment…' : label}
      </button>
      {error && <p className="form-alert" role="alert">{error}</p>}
    </div>
  )
}
