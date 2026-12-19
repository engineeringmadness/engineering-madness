import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { useParams } from 'wouter'
import { formatDate, getPost } from '@/core/posts/posts'
import { NotFound } from '@/pages/not-found'

export function PostPage() {
  const params = useParams<{ slug: string }>()
  const post = getPost(params.slug ?? '')

  useEffect(() => {
    if (!post) return

    document.title = `${post.title} · Engineering Madness`
    const description = document.querySelector('meta[name="description"]')
    description?.setAttribute('content', post.summary)

    return () => {
      document.title = 'Engineering Madness'
    }
  }, [post])

  if (!post) return <NotFound />

  return (
    <main id="main" className="mx-auto max-w-3xl px-6 pb-24 pt-16 md:pt-24">
      <a
        href="/#blog"
        className="inline-flex items-center gap-2 text-sm text-charcoal transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All writing
      </a>

      <header className="mt-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-mute">
          <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime} min read</span>
        </div>

        <h1 className="mt-6 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.0] tracking-[-0.04em] text-foreground">
          {post.title}
        </h1>

        {post.summary && (
          <p className="mt-6 max-w-2xl text-lg leading-7 text-charcoal">{post.summary}</p>
        )}
      </header>

      <div className="mt-12 border-t border-hairline pt-10">
        {/* Post bodies are trusted local markdown from content/posts. */}
        <article className="article" dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>

      <footer className="mt-16 border-t border-hairline pt-8">
        <a
          href="/#blog"
          className="inline-flex items-center gap-2 text-sm text-charcoal transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to all writing
        </a>
      </footer>
    </main>
  )
}
