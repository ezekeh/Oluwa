// The editor (Sanity Studio) at /studio. Log in with the account that owns the Sanity project.
import { isConfigured } from '@/sanity/env'
import Studio from './Studio'

export const dynamic = 'force-static'
export { viewport } from 'next-sanity/studio'

export default function StudioPage() {
  if (!isConfigured) {
    return (
      <main style={{ maxWidth: 640, margin: '12vh auto', padding: 24, fontFamily: 'system-ui, sans-serif', lineHeight: 1.6 }}>
        <h1>The editor isn’t connected yet</h1>
        <p>
          Add your Sanity project ID to the <code>.env.local</code> file (see <b>README.md</b>, step 2), then restart the
          website. Until then the site shows its starter content.
        </p>
      </main>
    )
  }
  return <Studio />
}
