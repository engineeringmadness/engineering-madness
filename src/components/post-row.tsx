import { ArrowUpRight } from 'lucide-react'
import { Link } from 'wouter'
import { formatDate, type Post } from '@/core/posts/posts'

export function PostRow({ post }: { post: Post }) {
  return (
    <article className="border-t border-hairline">
      <Link
        href={`/posts/${post.slug}`}
        className="group flex flex-col gap-4 py-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:flex-row md:items-baseline md:justify-between md:gap-10"
      >
        <div className="flex shrink-0 flex-col gap-1 md:w-40">
          <time dateTime={post.date.toISOString()} className="font-mono text-xs text-mute">
            {formatDate(post.date)}
          </time>
          <span className="font-mono text-xs text-mute">{post.readingTime} min read</span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground transition-colors group-hover:text-charcoal md:text-2xl">
            {post.title}
          </h3>
          {post.summary && (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-charcoal">{post.summary}</p>
          )}
        </div>

        <ArrowUpRight
          className="hidden size-4 shrink-0 text-mute transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground md:block"
          aria-hidden="true"
        />
      </Link>
    </article>
  )
}
