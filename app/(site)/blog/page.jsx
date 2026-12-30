import Link from 'next/link'
import { getContent } from '@/lib/fetch'
import { BLOG_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, Img } from '@/components/ui'
import { CtaBand } from '@/components/sections'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('blogPage')

const fmt = (d) => { try { return d ? new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '' } catch { return '' } }

export default async function BlogPage() {
  const { posts = [], settings = {} } = await getContent(BLOG_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const [featured, ...rest] = posts
  return (
    <>
      <section className="page-hero" aria-labelledby="blog-title">
        <div className="page-hero-card page-hero-card--compact">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fm=webp&fit=crop&w=1440&h=810&q=75"
            srcSet="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fm=webp&fit=crop&w=768&h=432&q=75 768w, https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fm=webp&fit=crop&w=1200&h=675&q=75 1200w, https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fm=webp&fit=crop&w=1600&h=900&q=75 1600w"
            sizes="100vw"
            width={1600}
            height={900}
            alt="Notebook and pen representing articles on teen purpose and identity"
            className="page-hero-media"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: '50% 45%' }}
          />
          <div className="page-hero-shade" aria-hidden="true" />
          <Eyebrow dot>The Blog</Eyebrow>
          <h1 className="display" id="blog-title">Notes on purpose, identity &amp; raising strong young people</h1>
          <p className="lede">Practical articles on the teenage years, mentoring, self-esteem, healthy choices and living with purpose.</p>
        </div>
      </section>

      {featured && (
        <section className="section" aria-label="Featured post">
          <Link href={`/blog/${featured.slug}`} className="panel feature-card" style={{ overflow:'hidden', textDecoration:'none', color:'inherit' }}>
            <div className="feature-card-media" style={{ background:'var(--card-2)' }}>
              {featured.cover?.asset && <Img image={featured.cover} aspect={4/3} widths={[700,1100]} sizes="(max-width:900px) 100vw, 55vw" style={{height:'100%'}} />}
            </div>
            <div style={{ padding:'clamp(24px,4vw,56px)', display:'flex', flexDirection:'column', justifyContent:'center' }}>
              <Eyebrow>{featured.category?.title || 'Featured'}</Eyebrow>
              <h2 className="h2" style={{ marginTop: 14 }}>{featured.title}</h2>
              {featured.excerpt && <p className="lede" style={{ marginTop: 16 }}>{featured.excerpt}</p>}
              <p style={{ marginTop: 20, color:'var(--muted)', fontSize:14 }}>{fmt(featured.publishedAt)}</p>
              <span className="btn btn--ghost" style={{ marginTop: 24, alignSelf:'flex-start' }}>Read article</span>
            </div>
          </Link>
        </section>
      )}

      <section className="section" id="posts" aria-labelledby="posts-title" style={{ paddingTop: featured ? 0 : undefined }}>
        <div className="section-head"><div><Eyebrow>All articles</Eyebrow><h2 className="h2" id="posts-title">Latest writing</h2></div></div>
        {rest.length ? (
          <ul style={{ listStyle:'none', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap:'var(--gutter)' }}>
            {rest.map((post) => (
              <li key={post._id}>
                <Link href={`/blog/${post.slug}`} style={{ display:'block', background:'var(--card)', borderRadius:'var(--radius)', overflow:'hidden', border:'1px solid var(--line)', textDecoration:'none', color:'inherit', height:'100%' }}>
                  <div style={{ aspectRatio:'16/10', background:'var(--card-2)' }}>
                    {post.cover?.asset && <Img image={post.cover} aspect={16/10} widths={[480,800]} sizes="(max-width:700px) 100vw, 33vw" />}
                  </div>
                  <div style={{ padding: 24 }}>
                    <p style={{ fontSize:12, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'var(--lilac)' }}>{post.category?.title || 'Article'}</p>
                    <h3 style={{ marginTop:10, fontSize:'clamp(20px,2vw,28px)', lineHeight:1.15, letterSpacing:'-.03em', fontWeight:600 }}>{post.title}</h3>
                    {post.excerpt && <p style={{ marginTop:10, color:'var(--muted)', lineHeight:1.6 }}>{post.excerpt}</p>}
                    <p style={{ marginTop:14, fontSize:13, color:'var(--muted)' }}>{fmt(post.publishedAt)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="panel" style={{ padding:'clamp(24px,4vw,48px)' }}>
            <p className="lede">Articles are coming soon. In the meantime, explore the <Link href="/books" style={{ textDecoration:'underline' }}>books</Link> and <Link href="/coaching" style={{ textDecoration:'underline' }}>mentorship</Link>.</p>
          </div>
        )}
      </section>

      <CtaBand cta={{ eyebrow:'Keep going', title:'Want this in your teenager’s life, not just on a page?', text:'Explore the books, mentorship, and talks that turn these ideas into real change.', primary:{ label:'Explore coaching', to:'/coaching' }, secondary:{ label:'Shop books', to:'/books' } }} contact={contact} />
    </>
  )
}
