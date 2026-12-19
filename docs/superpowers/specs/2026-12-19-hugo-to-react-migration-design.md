# Hugo to React migration: Engineering Madness

**Status:** Implemented, 2026-12-19

**Scope:** Replace the Hugo blog with a React single-page app while keeping `content/posts` as the article source of truth.

---

## 1. Summary

Engineering Madness was a Hugo site using the PaperMod theme. It is now a React 19, TypeScript, and Vite single-page app with three home sections:

1. Hero
2. Products
3. Writing

Articles are still authored as Markdown in `content/posts/*.md`. The app reads that directory at build time, parses front matter, renders the body, and exposes each post at `/posts/:slug`. Creating a new Markdown file is the only step needed to publish a post.

The Hugo configuration, layouts, archetypes, and PaperMod submodule have been removed. `content/posts` and `static` remain.

## 2. Goals

- Keep the existing Markdown authoring workflow.
- Reflect new posts automatically without editing an index or route list.
- Preserve existing article image paths such as `/4.jpg` and `/codex.png`.
- Present a personal editorial hero with atmospheric glows.
- Feature shipped products with real descriptions and links.
- Make the writing section the primary focus.
- Keep the visual language aligned with `DESIGN.md`.
- Provide a responsive, keyboard-accessible reading experience.
- Remove the Hugo build and theme from the repository.

## 3. Non-goals

- Server-side rendering or static pre-rendering.
- Search, tags, pagination, RSS, comments, or authentication.
- A CMS or browser-based editor.
- Product detail pages.
- Multi-author support.
- Global client state. Zustand remains installed but unused.
- Automated end-to-end tests.

## 4. Architecture

### Stack

| Concern | Choice |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 with the shadcn base theme |
| Routing | Wouter |
| Markdown | Marked |
| State | Local React state. Zustand is installed but not used. |

### File map

```text
content/posts/                  Markdown articles and front matter
static/                         Post images and site icon, served as Vite publicDir
src/core/posts/posts.ts         Parsing, filtering, sorting, slugs, reading time
src/core/products/products.ts   Product data
src/components/                 Header, footer, post row
src/pages/                      Home, post, and 404 screens
src/App.tsx                     Routes and scroll behavior
src/index.css                   Design tokens, article typography, glow, motion
index.html                      Document shell, metadata, favicon
vite.config.ts                  React, Tailwind, alias, publicDir
```

### Routes

| Route | Screen |
|---|---|
| `/` | Home: hero, products, writing |
| `/posts/:slug` | Article page |
| any other path | 404 |

`ScrollToTop` resets scroll on path changes and honors a hash target. Hash links use plain anchors because hash scrolling is browser behavior, not Wouter navigation.

## 5. Content pipeline

### Discovery

`src/core/posts/posts.ts` uses:

```ts
import.meta.glob('/content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})
```

All Markdown files are bundled at build time. The Vite dev server reflects new files on refresh. No route or index list is edited when a post is added.

### Front matter

The parser reads the first `---` delimited block and accepts simple `key: value` pairs. Matching single or double quotes are stripped.

Supported fields:

| Field | Use |
|---|---|
| `title` | Page heading and document title |
| `date` | Display date and sort order |
| `draft` | `true` hides the post |
| `pinned` | `true` features the post first |
| `summary` | List description and meta description |

Dates are normalized to `YYYY-MM-DD` before constructing a local `Date` so a `+05:30` timestamp does not shift the visible day.

### Filtering and ordering

- `draft: true` posts are excluded.
- Posts dated after the current time are excluded, matching Hugo's `buildFuture: false`.
- Order is pinned first, then newest date first.

### Slugs

The slug is the filename without `.md`.

### Hugo shortcodes

`relref` and `ref` shortcodes are rewritten before Markdown rendering:

```text
{{< relref "posts/platform-engineering.md" >}}  ->  /posts/platform-engineering
```

Only `content/posts/my-path.md` uses this today.

### Rendering

- `marked.parse` renders GFM Markdown, including tables and fenced code blocks.
- Rendered `<img>` tags receive `loading="lazy"` and `decoding="async"`.
- The body is injected with `dangerouslySetInnerHTML`.
- The content is trusted, authored in this repository, and never accepted from a request or user input. No sanitizer is used.

### Reading time

Word count is divided by 200 words per minute and rounded up, with a minimum of 1 minute.

### Images

`vite.config.ts` sets `publicDir: 'static'`. Images keep their root-relative paths:

```text
/4.jpg                -> static/4.jpg
/codex.png            -> static/codex.png
/rational-health.png  -> static/rational-health.png
/dux4j.png            -> static/dux4j.png
```

The two product screenshots are 1440x900 PNG captures of the product landing pages.

Vite serves these in development and copies them to the build root.

## 6. Screens

### Header

- Sticky, 64px tall, solid black background, hairline bottom border.
- Brand link to `/`.
- GitHub link to https://github.com/engineeringmadness with the GitHub mark.
- LinkedIn link to https://www.linkedin.com/in/compscikaran/ with the LinkedIn mark.
- The header keeps only the brand and social links. It has no section navigation or blog CTA.
- Social labels collapse to icons below the small breakpoint, with `aria-label` providing the name.
- Header links meet a 44px minimum touch height.
- A skip link targets `#main`.

### Hero

The hero is the only section with atmospheric depth.

- Two low-opacity radial washes use the existing tokens:
  - `--accent-orange-glow` on the left.
  - `--accent-blue-glow` on the right.
- A mask fades both washes toward the section bottom.
- The headline uses a serif display stack at `clamp(2.75rem, 8vw, 6rem)`, line-height 1.0, tracking `-0.04em`.
- The headline begins "I craft software." followed by "Then I write about the madness."
- The second headline line uses `--charcoal` for a quieter editorial register.
- Body copy states the seven years and counting in financial services, backend systems, dynamic frontends, data platforms, and the pipelines that keep systems running. It also names agentic coding and platform engineering.
- The capability line is backend, frontend, data platforms, and agentic coding. DevOps is not listed.
- Primary CTA: "Read the blog", white surface with black text.
- Secondary CTA: "See what I've built", surface-elevated ghost button.
- A monospace capability line closes the block.
- The hero content uses one 700ms entrance animation with `cubic-bezier(0.16, 1, 0.3, 1)`.

### Products

The section is a two-card grid, one card per product.

| Product | Description | Link |
|---|---|---|
| Rational Health | Nutrition app with lessons, vetted calculators, and an AI advisor. | https://rationalhealth.app/ |
| Dux4j | Redux-like state management for Java. | https://dux4j.engineeringmadness.dev/ |

Each card shows a 16:10 product screenshot flush at the top, then the name, description, metadata, and an external-link arrow. Cards use `--surface-card`, a strong hairline, and a 12px radius with no shadow. The whole card is the link. There is no subheading and no shipped count.

### Writing

- Section heading and a post count. There is no subtext under the heading.
- Maverick is the pinned post.
- The pinned post is a featured card with a "Pinned" marker, larger serif title, summary, date, and reading time.
- Remaining posts are hairline-separated rows with date, reading time, title, summary, and an arrow.
- The empty state reads "Nothing published yet."
- Every row links to `/posts/:slug`.

### Footer

- Hairline top border.
- Only the copyright and "Built with React" remain.
- No brand block, tagline, or footer navigation.

### Article

- Back link to the writing section.
- Date and reading time in monospace.
- Serif display title at `clamp(2.5rem, 7vw, 4.5rem)`.
- Summary as a subtitle.
- Body measure is 768px at 18px with 1.75 line height.
- Article styles cover headings, paragraphs, strong text, links, lists, blockquotes, citations, images, horizontal rules, inline code, code blocks, and tables.
- Code blocks use `--surface-deep`, a strong hairline, 12px radius, and Geist Mono.
- Images are full-width, lazy-loaded, 12px radius, with a hairline border.
- The document title becomes `<Post title> · Engineering Madness`.
- The meta description becomes the post summary.
- A footer link returns to all writing.

### 404

- Monospace 404 marker.
- Serif "That page isn't here." headline.
- Short recovery copy.
- "Back home" primary button.

## 7. Design system

The token spec and visual preview live in `.commandcode/design/design-system.md` and `.commandcode/design/design-system.html`. That directory is gitignored.

### Color

| Token | Value | Role |
|---|---|---|
| `--background` | `#000000` | Canvas |
| `--foreground` | `#fcfdff` | Headings and primary text |
| `--body` | `rgba(252, 253, 255, 0.86)` | Body copy |
| `--charcoal` | `rgba(252, 253, 255, 0.7)` | Secondary copy |
| `--mute` | `#a1a4a5` | Metadata |
| `--ash` | `#888e90` | Footer tertiary copy |
| `--surface-card` | `#0a0a0c` | Featured card |
| `--surface-elevated` | `#101012` | Ghost button |
| `--surface-deep` | `#06060a` | Code block |
| `--surface-light` | `#f1f7fe` | Primary button hover state |
| `--primary` | `#fcfdff` | Primary CTA |
| `--primary-foreground` | `#000000` | Primary CTA text |
| `--hairline` | `rgba(255, 255, 255, 0.06)` | Row dividers |
| `--hairline-strong` | `rgba(255, 255, 255, 0.14)` | Structural borders |
| `--divider-soft` | `rgba(255, 255, 255, 0.04)` | Footer divider |
| `--link` | `#3b9eff` | Inline article links |
| `--accent-orange-glow` | `rgba(255, 89, 0, 0.22)` | Hero wash |
| `--accent-blue-glow` | `rgba(0, 117, 255, 0.34)` | Hero wash |
| `--ring` | `#fcfdff` | Focus ring |

`--stone` (`#464a4d`) is reserved for disabled foreground. It is not used for visible text because it measures 2.35:1 against the canvas.

### Typography

| Role | Family | Size |
|---|---|---|
| Hero display | System serif stack | `clamp(2.75rem, 8vw, 6rem)` |
| Section display | System serif stack | `clamp(2.25rem, 5vw, 3.5rem)` |
| Article display | System serif stack | `clamp(2.5rem, 7vw, 4.5rem)` |
| UI and body | Inter Variable | 16px base |
| Article body | Inter Variable | 18px, 1.75 line height |
| Metadata | Geist Mono Variable | 12px |
| Code | Geist Mono Variable | 13px, 1.6 line height |

Domaine Display from `DESIGN.md` is proprietary and not licensed. The display face is a license-safe system serif stack: `Georgia, 'Times New Roman', Times, serif`.

### Spacing and shape

- Tailwind v4 4px base scale.
- Page container: 1200px.
- Article measure: 768px.
- Section padding: 80px mobile, 112px desktop.
- Buttons: 8px radius, 44px mobile, 36px desktop.
- Cards, code blocks, images: 12px radius.
- No shadow elevation. Hairlines and surface luminance carry depth.
- No pill radii.

### Motion

- Hero entrance only.
- 700ms, decelerating curve.
- Color and transform transitions at 150ms.
- `prefers-reduced-motion: reduce` disables the entrance and smooth scrolling.

### Accessibility

- Semantic `header`, `nav`, `main`, `section`, `article`, and `footer` elements.
- `aria-labelledby` on the products and writing sections.
- `aria-hidden` on decorative arrows and the glow layer.
- Visible `focus-visible` outlines on every interactive element.
- 44px minimum touch height on mobile CTAs and header links.
- Alt text comes from Markdown image syntax.
- No state is carried by color alone.
- The skip link is visually hidden until focused.

### Contrast results

| Pair | WCAG | APCA |
|---|---|---|
| Ink `#fcfdff` on black | 20.63:1 | Lc 107 |
| Body composite on black | 14.90:1 | Lc 84 |
| Charcoal composite on black | 9.78:1 | Lc 60 |
| Mute `#a1a4a5` on black | 8.37:1 | Lc 53 |
| Ash `#888e90` on black | 6.32:1 | Lc 41 |
| Link `#3b9eff` on black | 7.52:1 | Lc 49 |

One design check warning remains: the `DESIGN.md` link token has APCA Lc 49, below the checker's body-text threshold of Lc 60. It passes WCAG AA at 7.52:1 and is used for inline links, not paragraphs. The token was kept rather than introducing a new blue.

## 8. Deployment

The build output is `dist`:

```bash
npm install --include=dev
npm run build
```

Because this is a client-side SPA with path routes, the host must rewrite `/posts/*` to `index.html` so direct links and refreshes work. Static hosts without rewrites will return a 404 on direct article URLs.

A `netlify.toml` is included with:

- Build command `npm run build`.
- Publish directory `dist`.
- Node 22.
- `NPM_FLAGS=--include=dev` so Netlify installs the build tooling.
- A `/*` to `/index.html` rewrite for the client-side routes.

If the Netlify UI is used instead of the config file, the build command should be `npm run build`, the publish directory should be `dist`, the runtime should be Node 22, and `NPM_FLAGS` should be `--include=dev`.

No SSR or pre-render is configured. Social crawlers receive the document shell, not per-post metadata.

## 9. Cleanup

Removed:

- `config.yml`
- `archetypes/`
- `layouts/`
- `themes/PaperMod` submodule
- `.gitmodules`
- `.hugo_build.lock`
- Starter `src/App.css` and `src/assets/`
- `static/richard.png` favicon asset

Added:

- `static/rational-health.png` and `static/dux4j.png` product card screenshots.

Kept:

- `content/posts/`
- `static/`

Rewritten:

- `README.md` now documents the React app and the content workflow.

The deletions are staged in git. No commit was created.

## 10. Verification

- `npm run lint`: clean.
- `npm run build`: TypeScript and Vite build pass.
- `check.mjs`: 0 FAIL, 1 APCA WARN on the link token.
- Browser, desktop and mobile:
  - Home renders hero, products, and writing.
  - Header shows the brand plus GitHub and LinkedIn links.
  - Product cards show the 1440x900 landing page screenshots.
  - Maverick is the pinned featured post.
  - Article route renders title, headings, images, and code blocks.
  - Images resolve from `static/` and lazy-load.
  - `relref` resolves to `/posts/platform-engineering`.
  - 404 route renders correctly.
  - Console has no errors.
- `index.html` has no favicon link.
- Build output contains the parsed posts and all static images at the root.

## 11. Known limitations

- Direct article URLs require a server rewrite in production.
- No SSR or per-post social metadata.
- The Markdown parser has no automated unit test. It is verified through the built bundle and browser checks.
- `dangerouslySetInnerHTML` is only safe because the Markdown source is trusted and repository-controlled.
- The design checker does not read TSX class names. Contrast was measured from the actual token pairs and the rendered interface.
- Product card screenshots are static snapshots. Recapture them when either product landing page changes.
- Zustand is installed but unused.

## 12. Future work

- Add a small parser test suite if the front matter format grows.
- Add pagination or search when the post count makes the single list unwieldy.
- Add tag support if posts start carrying tags.
- Add RSS and pre-rendering if search or social discovery becomes a priority.
- Move from a system serif to a licensed display face if one becomes available.
