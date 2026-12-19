import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'wouter'
import { PostRow } from '@/components/post-row'
import { formatDate, posts, type Post } from '@/core/posts/posts'
import { products } from '@/core/products/products'

export function Home() {
  return (
    <main id="main">
      <Hero />
      <Products />
      <Writing />
    </main>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-hairline">
      <div className="atmospheric-glow" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1200px] px-6 pb-20 pt-20 md:pb-28 md:pt-28">
        <div className="hero-enter max-w-5xl">
          <h1 className="font-display text-[clamp(2.75rem,8vw,6rem)] leading-[1.0] tracking-[-0.04em] text-foreground">
            I craft software.
            <span className="mt-1 block text-charcoal">Then I write about the madness.</span>
          </h1>

          <p className="mt-8 max-w-4xl text-lg leading-7 text-body">
            Seven years and counting in financial services building backend systems, dynamic
            frontends, data platforms, and the pipelines that keep systems running. I also write
            about agentic coding &amp; platform engineering, and everything that breaks in between.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href="#blog"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-surface-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-9"
            >
              Read the blog
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="#products"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-hairline-strong bg-surface-elevated px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-9"
            >
              See what I&apos;ve built
            </a>
          </div>

          <p className="mt-10 font-mono text-xs tracking-[0.02em] text-mute">
            Backend · Frontend · Data platforms · Agentic coding
          </p>
        </div>
      </div>
    </section>
  )
}

function Products() {
  return (
    <section
      id="products"
      aria-labelledby="products-title"
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 py-20 md:py-28"
    >
      <h2
        id="products-title"
        className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.035em] text-foreground"
      >
        Things I&apos;ve built
      </h2>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {products.map((product) => (
          <a
            key={product.url}
            href={product.url}
            target="_blank"
            rel="noreferrer"
            className="product-card group flex flex-col overflow-hidden rounded-xl border border-hairline-strong bg-surface-card hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <div className="overflow-hidden border-b border-hairline bg-surface-deep">
              <img
                src={product.image}
                alt={`${product.name} landing page`}
                loading="lazy"
                decoding="async"
                className="aspect-[11/5] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>

            <div className="product-card-body flex flex-1 flex-col p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                  {product.name}
                </h3>
                <ArrowUpRight
                  className="size-5 shrink-0 text-mute transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-foreground motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-base leading-7 text-charcoal">{product.description}</p>
              <p className="mt-auto pt-6 font-mono text-xs text-mute">{product.meta}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

function Writing() {
  const featured = posts.find((post) => post.pinned)
  const rest = featured ? posts.filter((post) => post.slug !== featured.slug) : posts

  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      className="border-t border-hairline"
    >
      <div className="mx-auto max-w-[1200px] scroll-mt-20 px-6 py-20 md:py-28">
        <div className="flex items-end justify-between gap-6">
          <h2
            id="blog-title"
            className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.035em] text-foreground"
          >
            Writing
          </h2>
          <p className="shrink-0 font-mono text-xs text-mute">{posts.length} posts</p>
        </div>

        {featured && (
          <div className="mt-12">
            <FeaturedPost post={featured} />
          </div>
        )}

        <div className="mt-8 border-b border-hairline">
          {rest.map((post) => (
            <PostRow key={post.slug} post={post} />
          ))}
        </div>

        {!featured && rest.length === 0 && (
          <p className="mt-12 text-sm text-charcoal">Nothing published yet.</p>
        )}
      </div>
    </section>
  )
}

function FeaturedPost({ post }: { post: Post }) {
  return (
    <Link
      href={`/posts/${post.slug}`}
      className="group block rounded-xl border border-hairline-strong bg-surface-card p-6 transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-xs text-mute">Pinned</span>
        <ArrowUpRight
          className="size-5 text-mute transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-foreground"
          aria-hidden="true"
        />
      </div>

      <h3 className="mt-6 font-display text-3xl leading-[1.05] tracking-[-0.03em] text-foreground md:text-4xl">
        {post.title}
      </h3>
      {post.summary && (
        <p className="mt-3 max-w-2xl text-base leading-7 text-charcoal">{post.summary}</p>
      )}
      <p className="mt-6 font-mono text-xs text-mute">
        {formatDate(post.date)} · {post.readingTime} min read
      </p>
    </Link>
  )
}
