# anwarpage.github.io

Minimalist editorial personal website for **M. Kaspul Anwar**, built with Next.js 16 (App Router, static export), React 19, TypeScript, and Tailwind CSS v4.

## Where to Edit Content

| What you want to change | File |
| --- | --- |
| Homepage bio, role, featured projects, social links, experiences, education, toolkit, footer tagline | `src/content/site.ts` |
| Beliefs & principles (`/beliefs`) | `src/content/beliefs.md` |
| Project case studies (`/projects` & `/projects/<slug>`) | `src/content/projects/<slug>.md` |
| Project cover images & diagrams | `public/projects/<slug>/` |
| Blog / Medium essays (`/blog`) | `src/content/blog/<slug>.md` |
| Homepage layout / JSX | `src/app/page.tsx` |
| Visual tokens & typography (`Google Sans Flex` + `Google Sans Code` + `La Belle Aurore`) | `src/app/globals.css`, `src/app/layout.tsx` & `BRAND_GUIDELINES.md` |

## Commands

```bash
npm run dev                        # Start local dev server
npm run new:project -- "Title"     # Scaffold project .md + public/projects/<slug>/
npm run new:post -- "Title"        # Scaffold blog entry .md
npm run check                      # Typecheck + validate content + unit tests
npm run lint                       # Run ESLint
npm run build                      # Build static export into out/ (gitignored)
```
