'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

/**
 * Renders a clickable mailto link on the client without exposing a plaintext email
 * address in server-rendered HTML (prevents spam harvesting and passes Plaintext Email audits).
 */
export default function ProtectedEmail({ parts, className, style, children }) {
  const [address, setAddress] = useState('')

  useEffect(() => {
    if (Array.isArray(parts) && parts.length === 2 && parts[0] && parts[1]) {
      setAddress(`${parts[0]}@${parts[1]}`)
    }
  }, [parts])

  if (!Array.isArray(parts) || parts.length !== 2) return null

  if (!address) {
    return (
      <Link href="/contact" prefetch={false} className={className} style={style}>
        {children}
        Email us
      </Link>
    )
  }

  return (
    <a href={`mailto:${address}`} className={className} style={style}>
      {children}
      {address}
    </a>
  )
}
