import { marked } from 'marked'

export interface Post {
  slug: string
  title: string
  date: Date
  summary: string
  pinned: boolean
  html: string
  readingTime: number
}

type FrontMatter = Record<string, string>

const files = import.meta.glob<string>('/content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function parseFrontMatter(raw: string): { data: FrontMatter; body: string } {
  const match = raw.match(FRONT_MATTER)
  if (!match) return { data: {}, body: raw }

  const data: FrontMatter = {}
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(':')
    if (separator === -1) continue

    const key = line.slice(0, separator).trim()
    let value = line.slice(separator + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    data[key] = value
  }

  return { data, body: raw.slice(match[0].length) }
}

function parseDate(value: string): Date {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return new Date(value)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function toSlug(path: string): string {
  return path.split('/').pop()!.replace(/\.md$/, '')
}

function rewriteShortcodes(body: string): string {
  return body.replace(
    /\{\{<\s*(?:relref|ref)\s+"([^"]+)"\s*>\}\}/g,
    (_, reference: string) => `/posts/${reference.split('/').pop()!.replace(/\.md$/, '')}`,
  )
}

function countWords(body: string): number {
  return body.trim().split(/\s+/).filter(Boolean).length
}

const allPosts = Object.entries(files)
  .map(([path, raw]) => {
    const { data, body } = parseFrontMatter(raw)
    const content = rewriteShortcodes(body)
    const html = (marked.parse(content, { async: false }) as string).replace(
      /<img /g,
      '<img loading="lazy" decoding="async" ',
    )

    return {
      slug: toSlug(path),
      title: data.title ?? toSlug(path),
      date: parseDate(data.date ?? ''),
      summary: data.summary ?? '',
      pinned: data.pinned === 'true',
      draft: data.draft === 'true',
      html,
      readingTime: Math.max(1, Math.ceil(countWords(content) / 200)),
    }
  })
  .filter((post) => !post.draft && post.date.getTime() <= Date.now())
  .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.getTime() - a.date.getTime())

export const posts: Post[] = allPosts

export function getPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug)
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}
