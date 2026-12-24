'use client'
import { useState } from 'react'
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle'

/** One-click "Accept & Confirm" on a mentorship application:
 *  stamps confirmedAt (idempotent) and sends the family portal welcome email. */
export function acceptApplicationAction(props) {
  const { id, type, published } = props
  const [working, setWorking] = useState(false)

  if (type !== 'mentorshipApplication') return null
  const confirmed = Boolean(published?.confirmedAt)

  const onHandle = async () => {
    if (working || confirmed) return
    setWorking(true)
    try {
      const res = await fetch('/api/ops/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: id }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || !body.ok) {
        alert(body?.error || body?.errors?.[0] || 'Could not confirm application.')
        return
      }
      props.onComplete()
    } catch {
      alert('Network error — application not confirmed.')
    } finally {
      setWorking(false)
    }
  }

  return {
    label: confirmed ? 'Already confirmed' : 'Accept & Confirm',
    icon: CheckmarkCircleIcon,
    disabled: confirmed || working,
    tone: 'positive',
    onHandle: confirmed ? undefined : onHandle,
    title: confirmed ? 'This application is already confirmed.' : undefined,
  }
}
