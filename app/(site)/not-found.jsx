import Link from 'next/link'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <section className="section" style={{ minHeight: '50vh' }}>
      <p className="eyebrow">Page not found</p>
      <h1 className="h2" style={{ marginTop: 16 }}>This page doesn’t exist.</h1>
      <p className="lede" style={{ marginTop: 18 }}>It may have moved. Try the home page or the menu above.</p>
      <div className="actions" style={{ marginTop: 28 }}>
        <Link className="btn" href="/">Go to the home page</Link>
      </div>
    </section>
  )
}
