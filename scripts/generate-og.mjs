import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { posts, resolveLocalImage, staticDir } from './posts.mjs'

const WIDTH = 1200
const HEIGHT = 630
const LEFT = 80
const RIGHT = WIDTH - 80
const AVAILABLE_WIDTH = RIGHT - LEFT
const CONTENT_TOP = 132
const CONTENT_BOTTOM = 536
const CONTENT_HEIGHT = CONTENT_BOTTOM - CONTENT_TOP
const FOOTER_BASELINE = 586
const TITLE_SIZES = [92, 84, 76, 68, 60, 52, 46, 40]
const SUMMARY_FONT_SIZE = 28
const SUMMARY_LINE_HEIGHT = 38
const SUMMARY_GAP = 18

const SERIF = "Georgia, 'DejaVu Serif', 'Times New Roman', serif"
const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif"
const MONO = "'Geist Mono', Consolas, 'DejaVu Sans Mono', monospace"

const ogDir = path.join(staticDir, 'og')

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function stripPictographs(value) {
  return String(value)
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  for (const word of words) {
    if (!line) {
      line = word
    } else if ((line + ' ' + word).length <= maxChars) {
      line += ' ' + word
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

function truncateLine(line, maxChars) {
  if (line.length <= maxChars) return line
  return `${line.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`
}

function summaryLines(rawSummary) {
  const summary = stripPictographs(rawSummary)
  if (!summary) return []

  const maxChars = Math.floor(AVAILABLE_WIDTH / (SUMMARY_FONT_SIZE * 0.52))
  let lines = wrapText(summary, maxChars)
  if (lines.length > 2) {
    lines = lines.slice(0, 2)
    lines[1] = truncateLine(lines[1], maxChars)
  }
  return lines
}

function layout(rawTitle, rawSummary) {
  const title = stripPictographs(rawTitle) || rawTitle
  const summary = summaryLines(rawSummary)
  const summaryHeight = summary.length
    ? SUMMARY_GAP + summary.length * SUMMARY_LINE_HEIGHT
    : 0

  let fontSize = TITLE_SIZES[TITLE_SIZES.length - 1]
  let lines = []
  let lineHeight = 0

  for (const size of TITLE_SIZES) {
    const maxChars = Math.max(8, Math.floor(AVAILABLE_WIDTH / (size * 0.54)))
    const candidate = wrapText(title, maxChars)
    const height = candidate.length * Math.round(size * 1.1) + summaryHeight
    if (candidate.length <= 3 && height <= CONTENT_HEIGHT) {
      fontSize = size
      lines = candidate
      lineHeight = Math.round(size * 1.1)
      break
    }
  }

  if (lines.length === 0) {
    const maxChars = Math.max(8, Math.floor(AVAILABLE_WIDTH / (fontSize * 0.54)))
    lines = wrapText(title, maxChars).slice(0, 3)
    lineHeight = Math.round(fontSize * 1.1)
    if (lines.length === 3) lines[2] = truncateLine(lines[2], maxChars)
  }

  const titleHeight = lines.length * lineHeight
  const totalHeight = titleHeight + summaryHeight
  return { title: { lines, fontSize, lineHeight, height: titleHeight }, summary, summaryHeight, totalHeight }
}

function buildOverlaySvg(post, { hasPhoto }) {
  const block = layout(post.title, post.summary)
  const startY = hasPhoto
    ? CONTENT_BOTTOM - block.totalHeight
    : CONTENT_TOP + Math.max(0, (CONTENT_HEIGHT - block.totalHeight) / 2)

  const titleBaseline = (index) =>
    startY + index * block.title.lineHeight + block.title.fontSize * 0.8

  const titleSvg = block.title.lines
    .map((line, index) => {
      const letterSpacing = -Math.round(block.title.fontSize * 0.02)
      return `<text x="${LEFT}" y="${Math.round(titleBaseline(index))}" font-family="${SERIF}" font-size="${block.title.fontSize}" font-weight="400" letter-spacing="${letterSpacing}" fill="#fcfdff">${escapeXml(line)}</text>`
    })
    .join('\n  ')

  const summaryTop = startY + block.title.height + SUMMARY_GAP
  const summarySvg = block.summary
    .map((line, index) => {
      const baseline =
        summaryTop + index * SUMMARY_LINE_HEIGHT + SUMMARY_FONT_SIZE * 0.8
      return `<text x="${LEFT}" y="${Math.round(baseline)}" font-family="${SANS}" font-size="${SUMMARY_FONT_SIZE}" fill="#e6e7e8" fill-opacity="0.86">${escapeXml(line)}</text>`
    })
    .join('\n  ')

  const photoShade = hasPhoto
    ? `
  <defs>
    <linearGradient id="vshade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000000" stop-opacity="0.68" />
      <stop offset="0.26" stop-color="#000000" stop-opacity="0.16" />
      <stop offset="0.5" stop-color="#000000" stop-opacity="0.62" />
      <stop offset="1" stop-color="#000000" stop-opacity="0.96" />
    </linearGradient>
    <linearGradient id="hshade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000" stop-opacity="0.68" />
      <stop offset="0.72" stop-color="#000000" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#vshade)" />
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#hshade)" />`
    : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  ${photoShade}
  <text x="${LEFT}" y="76" font-family="${MONO}" font-size="21" letter-spacing="3.5" fill="#fcfdff" fill-opacity="0.72">ENGINEERING MADNESS</text>
  ${titleSvg}
  ${summarySvg}
  <text x="${LEFT}" y="${FOOTER_BASELINE}" font-family="${MONO}" font-size="20" fill="#a1a4a5">engineeringmadness.dev</text>
</svg>`
}

async function buildTitleCardBackground() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="0%" r="72%">
      <stop offset="0%" stop-color="#ff801f" stop-opacity="0.22" />
      <stop offset="55%" stop-color="#ff801f" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#ff801f" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#000000" />
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)" />
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

async function renderCard(base, post, hasPhoto) {
  const overlay = Buffer.from(buildOverlaySvg(post, { hasPhoto }))
  return sharp(base)
    .composite([{ input: overlay }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()
}

rmSync(ogDir, { recursive: true, force: true })
mkdirSync(ogDir, { recursive: true })

const titleCardBackground = await buildTitleCardBackground()
let generated = 0

for (const post of posts) {
  const photoPath = resolveLocalImage(post.image)
  const base = photoPath
    ? await sharp(photoPath)
        .rotate()
        .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
        .toBuffer()
    : titleCardBackground

  const buffer = await renderCard(base, post, Boolean(photoPath))
  const output = path.join(ogDir, `${post.slug}.jpg`)
  writeFileSync(output, buffer)
  generated += 1
  console.log(`og: ${post.slug}.jpg (${Math.round(buffer.length / 1024)} KB)${photoPath ? '' : ' [title card]'}`)
}

console.log(`Generated ${generated} OG images in static/og`)
