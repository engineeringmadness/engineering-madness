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

## Deployment

Netlify builds with `npm run build` and publishes `dist`. `netlify.toml` pins Node 22, installs dev dependencies, and rewrites `/posts/*` to `index.html` so direct article links work.

## Structure

```text
content/posts/        Markdown articles
static/               Post images and site icon
src/core/             Post and product logic
src/components/       Shared UI
src/pages/            Home, post, and 404 screens
src/index.css         Design tokens and article typography
```
