import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const postsDir = path.join(rootDir, 'content', 'posts')
export const staticDir = path.join(rootDir, 'static')
export const SITE_URL = (process.env.SITE_URL ?? 'https://engineeringmadness.dev').replace(/\/$/, '')
export const DEFAULT_DESCRIPTION =
  'Engineering Madness is a blog about software, data, platform engineering, and agentic coding by a developer with seven years in financial services.'

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/
const MD_IMAGE = /!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/
const HTML_IMAGE = /<img[^>]+src=["']([^"']+)["']/i

function parseFrontMatter(raw) {
  const match = raw.match(FRONT_MATTER)
  if (!match) return { data: {}, body: raw }

  const data = {}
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

// Matches the app's date handling (local midnight from the date prefix).
function parseDate(value) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return new Date(value)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function findCoverImage(data, body) {
  if (data.image) return data.image
  const withoutCode = body.replace(/```[\s\S]*?```/g, '')
  const md = withoutCode.match(MD_IMAGE)
  const html = withoutCode.match(HTML_IMAGE)
  if (md && html) return md.index < html.index ? md[1] : html[1]
  return md?.[1] ?? html?.[1] ?? ''
}

function resolvePublishedAt(rawDate, date) {
  const parsed = new Date(rawDate)
  return Number.isNaN(parsed.getTime()) ? date.toISOString() : parsed.toISOString()
}

function readAllPosts() {
  return readdirSync(postsDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = readFileSync(path.join(postsDir, file), 'utf8')
      const { data, body } = parseFrontMatter(raw)
      const slug = file.replace(/\.md$/, '')
      const date = parseDate(data.date ?? '')
      return {
        slug,
        title: data.title ?? slug,
        date,
        publishedAt: resolvePublishedAt(data.date ?? '', date),
        summary: data.summary ?? '',
        pinned: data.pinned === 'true',
        draft: data.draft === 'true',
        body,
        image: findCoverImage(data, body),
      }
    })
}

export const posts = readAllPosts()
  .filter((post) => !post.draft && post.date.getTime() <= Date.now())
  .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.getTime() - a.date.getTime())
  .map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    publishedAt: post.publishedAt,
    summary: post.summary,
    pinned: post.pinned,
    image: post.image,
  }))

export function resolveLocalImage(image) {
  if (!image || /^(https?:)?\/\//i.test(image)) return null
  const relative = image.replace(/^\/+/, '').split(/[?#]/)[0]
  const fullPath = path.join(staticDir, relative)
  return existsSync(fullPath) ? fullPath : null
}
