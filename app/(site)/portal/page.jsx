import { siteMetadata } from '@/lib/metadata'
import { requireWriteClient } from '@/lib/sanityServer'
import { formatNaira } from '@/lib/payments/pricing'
import { PortalPayButton } from '@/components/PortalPayButton'
import '@/styles/site.css'
import '@/styles/books.css' // .steps and .order-alt used below

export const dynamic = 'force-dynamic'
export const generateMetadata = () => siteMetadata(null, { title: 'Family portal' })

export default async function PortalPage({ searchParams }) {
  const { token } = await searchParams
  let apps = []
  let error = ''
  if (token) {
    try {
      const c = requireWriteClient()
      apps = await c.fetch(`*[_type == "mentorshipApplication" && portalToken == $token] | order(_createdAt desc){
        _id, parentName, studentName, status, paymentPlan, confirmedAt, amount,
        "payments": *[_type == "mentorshipPayment" && application._ref == ^._id] | order(installmentIndex asc){ installmentIndex, amount, dueDate, status }
      }`, { token: String(token) })
      if (!apps.length) error = 'This portal link was not found. Please check the link in your email.'
    } catch {
      error = 'The portal is temporarily unavailable. Please try again shortly.'
    }
  } else {
    error = 'Open this page using the private link sent to your email.'
  }

  return (
    <main className="section" style={{ paddingTop: 'clamp(80px, 14vh, 160px)', minHeight: '70vh' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <p className="eyebrow">Family portal</p>
        <h1 className="h1" style={{ marginBottom: 24 }}>Your mentorship applications</h1>
        {error && <p className="lede">{error}</p>}
        {apps.map((app) => {
          const next = (app.payments || []).find((p) => p.status !== 'paid' && p.status !== 'failed')
          return (
            <div className="panel" key={app._id} style={{ padding: 'clamp(24px, 4vw, 40px)', marginBottom: 24 }}>
              <h2 className="h3">{app.studentName || 'Student'}</h2>
              <p className="order-alt">Status: <b>{app.status || 'pending'}</b>{app.confirmedAt ? ' · Accepted' : ' · Awaiting acceptance'}</p>
              {app.amount != null && <p className="order-alt">Programme fee: <b>{formatNaira(app.amount)}</b></p>}
              {(app.payments || []).length > 0 && (
                <ul className="steps" style={{ marginTop: 16 }}>
                  {app.payments.map((p) => (
                    <li key={p.installmentIndex}>
                      <span><b>Instalment {p.installmentIndex + 1}</b> — {formatNaira(p.amount)} · {p.status}{p.dueDate ? ` · due ${p.dueDate}` : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="actions" style={{ marginTop: 20 }}>
                {next && <PortalPayButton token={String(token)} index={next.installmentIndex} label={`Pay instalment ${next.installmentIndex + 1} (${formatNaira(next.amount)})`} />}
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}
