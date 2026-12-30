'use client'
// Online book checkout (Flutterwave). Saves the order in Sanity first, then sends
// the buyer to Flutterwave; free soft copies skip payment and go straight to download.
import { useEffect, useState } from 'react'
import { keepNumber, numberOnly } from '@/lib/numberInput'
import { priceToNumber } from '@/lib/payments/pricing'

export function BookCheckout({ books = [], whatsapp = '' }) {
  const [bookId, setBookId] = useState(books[0]?._id || '')
  const [format, setFormat] = useState('hard')
  const [copies, setCopies] = useState(1)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const slug = params.get('book')
    const requestedFormat = params.get('format')
    if (!slug) return
    const match = books.find((b) => b.slug === slug || b._id === slug)
    if (match) {
      setBookId(match._id)
      const isFree = priceToNumber(match.price) === 0
      if (requestedFormat === 'soft' || isFree) setFormat('soft')
    }
    document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [books])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, format, copies: Number(copies) || 1, name, email, whatsapp: phone, city }),
      })
      const data = await res.json()
      if (data?.ok && (data.checkoutUrl || data.successUrl)) {
        window.location.href = data.checkoutUrl || data.successUrl
        return
      }
      setError(data?.errors?.join(' ') || data?.error || 'Could not start checkout. Please try again or order on WhatsApp.')
    } catch {
      setError('Could not start checkout. Please try again or order on WhatsApp.')
    } finally {
      setBusy(false)
    }
  }

  const selected = books.find((b) => b._id === bookId)
  const selectedIsFree = selected ? priceToNumber(selected.price) === 0 : false
  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field field--full">
        <label htmlFor="co-book">Book</label>
        <select
          id="co-book"
          name="book"
          value={bookId}
          onChange={(e) => {
            const nextId = e.target.value
            setBookId(nextId)
            const nextBook = books.find((b) => b._id === nextId)
            if (nextBook && priceToNumber(nextBook.price) === 0) setFormat('soft')
          }}
          required
        >
          {books.map((b) => <option key={b._id} value={b._id}>{b.title}{b.price ? ` (${b.price})` : ''}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="co-format">Format</label>
        <select id="co-format" name="format" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="hard">Hard copy</option>
          <option value="soft">Soft copy (download)</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="co-copies">Copies</label>
        <input id="co-copies" name="copies" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} {...numberOnly('digits')} value={copies} onChange={(e) => setCopies(keepNumber('digits', e.target.value))} required />
      </div>
      <div className="field field--full">
        <label htmlFor="co-name">Full name</label>
        <input id="co-name" name="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="field field--full">
        <label htmlFor="co-email">Email address</label>
        <input id="co-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field field--full">
        <label htmlFor="co-phone">WhatsApp number</label>
        <input id="co-phone" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="e.g. 0803 123 4567" {...numberOnly('phone')} value={phone} onChange={(e) => setPhone(keepNumber('phone', e.target.value))} required />
      </div>
      <div className="field field--full">
        <label htmlFor="co-city">Delivery city (hard copies)</label>
        <input id="co-city" name="city" type="text" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} />
      </div>
      <div className="form-foot">
        <button className="btn btn--sun" type="submit" disabled={busy || !bookId}>
          {busy
            ? (selectedIsFree ? 'Preparing download…' : 'Starting checkout…')
            : selectedIsFree
              ? 'Get free copy'
              : selected?.price
                ? `Get now · ${selected.price}`
                : 'Get now'}
        </button>
      </div>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {whatsapp && <p className="form-small">Prefer to confirm by chat? Message us on WhatsApp.</p>}
    </form>
  )
}
