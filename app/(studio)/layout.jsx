// The editor has its own page frame, separate from the website's design.
export const metadata = { title: 'Edit the website', robots: { index: false } }

export default function StudioLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}
