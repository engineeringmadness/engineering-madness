# Engineering Madness

Personal site for writing about software, data platforms, agentic coding, and the parts of engineering that fight back.

The Hugo site has been replaced by a React app. `content/posts` is still the source of truth for articles.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4 with the shadcn base theme
- Wouter for the two routes
- Marked for article rendering
- Zustand is installed for future client state

## Content

Add a Markdown file to `content/posts`. It appears in the app on the next build or dev refresh with no index to update.

```md
---
title: "Post title"
date: 2026-04-30T10:50:09+05:30
draft: false
pinned: false
summary: "One line that appears in the post list"
---

Body content starts here.
```

- `draft: true` hides the post.
- `pinned: true` features it at the top of the writing section.
- Hugo `relref` shortcodes are rewritten to app routes.
- Post images live in `static/` and are referenced as `/image.jpg`. Vite serves and copies that directory as the public root.

## Commands

```bash
npm install --include=dev
npm run dev
npm run build
npm run lint
npm run preview
```

## Link previews

Open Graph and Twitter meta tags are generated at build time from `content/posts`:

- `prebuild` (`scripts/generate-og.mjs`) renders a 1200×630 JPEG per post into `static/og/` (gitignored) using the post's lead image and the site design tokens. Posts without an image get a title card. Run `npm run generate:og` to regenerate locally.
- `postbuild` (`scripts/generate-meta.mjs`) writes `dist/posts/<slug>/index.html` and `dist/posts/<slug>.html` with per-post title, description, canonical URL, image, and article metadata.
- `static/og-default.jpg` is the fallback image for the home page and any post without a generated card.
- Set `SITE_URL` to override the default `https://engineeringmadness.dev` origin used in canonical and image URLs.

## Deployment

Netlify builds with `npm run build` and publishes `dist`. `netlify.toml` pins Node 22, installs dev dependencies (needed for `sharp` during the build), and rewrites unknown paths to `index.html` for the SPA. The static post pages take precedence over that rewrite, so link-preview crawlers receive the correct per-post metadata. The `/og/*` header rule sets a one-hour cache lifetime for generated preview images.

## Structure

```text
content/posts/        Markdown articles
static/               Post images and site icon
src/core/             Post and product logic
src/components/       Shared UI
src/pages/            Home, post, and 404 screens
src/index.css         Design tokens and article typography
```
