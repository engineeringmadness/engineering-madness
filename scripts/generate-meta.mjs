import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { DEFAULT_DESCRIPTION, posts, rootDir, SITE_URL, staticDir } from './posts.mjs'

const distDir = path.join(rootDir, 'dist')
const templatePath = path.join(distDir, 'index.html')
if (!existsSync(templatePath)) {
  console.error('dist/index.html not found. Run `vite build` first.')
  process.exit(1)
}

const template = readFileSync(templatePath, 'utf8')
const META_BLOCK = /[ \t]*<!-- meta:start -->[\s\S]*?<!-- meta:end -->/
if (!META_BLOCK.test(template)) {
  console.error('Could not find <!-- meta:start --> / <!-- meta:end --> markers in dist/index.html')
  process.exit(1)
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderMeta({
  title,
  description,
  url,
  image,
  imageAlt,
  type = 'website',
  publishedTime,
}) {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    `<meta property="og:site_name" content="Engineering Madness" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`,
  ]

  if (publishedTime) {
    tags.push(`<meta property="article:published_time" content="${escapeHtml(publishedTime)}" />`)
  }

  tags.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
  )

  return tags.map((tag) => `    ${tag}`).join('\n')
}

function injectMeta(html, block) {
  return html.replace(
    META_BLOCK,
    `    <!-- meta:start -->\n${block}\n    <!-- meta:end -->`,
  )
}

let generated = 0

for (const post of posts) {
  const title = `${post.title} · Engineering Madness`
  const description = post.summary || DEFAULT_DESCRIPTION
  const url = `${SITE_URL}/posts/${post.slug}`
  const ogImagePath = path.join(staticDir, 'og', `${post.slug}.jpg`)
  const image = existsSync(ogImagePath)
    ? `${SITE_URL}/og/${post.slug}.jpg`
    : `${SITE_URL}/og-default.jpg`

  const block = renderMeta({
    title,
    description,
    url,
    image,
    imageAlt: post.title,
    type: 'article',
    publishedTime: post.publishedAt,
  })
  const html = injectMeta(template, block)

  const postDir = path.join(distDir, 'posts', post.slug)
  mkdirSync(postDir, { recursive: true })
  writeFileSync(path.join(postDir, 'index.html'), html)
  writeFileSync(path.join(distDir, 'posts', `${post.slug}.html`), html)
  generated += 1
}

console.log(`Generated static meta pages for ${generated} posts`)
