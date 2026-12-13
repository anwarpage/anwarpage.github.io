# Content Guide

All portfolio content is managed directly in VS Code and committed to Git — no external CMS required.

## Structure

- `src/content/projects/<slug>.md` — Project case studies (listed on `/projects`, rendered at `/<slug>`)
- `src/content/blog/<slug>.md` — Blog / Medium essay entries (listed on `/` and `/blog`)
- `src/content/beliefs.md` — Beliefs & principles page (rendered at `/beliefs`)
- `src/content/site.ts` — Profile, homepage intro, featured project slugs, page intros, education, toolkit, and social links
- `src/content/contributions.ts` — Work experiences, organizations, honors, quote, and date-range formatting (rendered at `/contributions`)
- `public/projects/<slug>/` — All cover images (`cover.avif` / `cover.png`) and diagrams for that project

## Quick Commands

```bash
# Create a new project (.md + public/projects/<slug>/ folder)
npm run new:project -- "Project Name"

# Create a new blog entry
npm run new:post -- "Essay Title"

# Validate TypeScript + frontmatter + local image paths
npm run check
```

## Frontmatter Reference

### Project (`src/content/projects/<slug>.md`)

```yaml
---
title: Full Project Title - Subtitle
shortTitle: Short Name            # Optional: label shown on homepage
description: One-sentence summary.
date: 2026-05-01                  # Required: YYYY-MM-DD
category: Machine Learning        # Machine Learning | Web | Mobile | Systems (comma-separated for multiple)
image: /projects/<slug>/cover.avif
liveUrl: https://example.com      # Optional
githubUrl: https://github.com/... # Supports multiple: "Label | URL, Label 2 | URL 2"
draft: true                       # Optional: hidden in production builds, visible in dev
---
```

### Blog (`src/content/blog/<slug>.md`)

```yaml
---
title: Essay Title
description: One-sentence summary.
date: 2026-05-01                  # Required: YYYY-MM-DD
readTime: 5 min read
mediumUrl: https://medium.com/@mkaspulanwar/...
draft: true                       # Optional: hidden in production builds
---
```
