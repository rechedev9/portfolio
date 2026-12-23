# luisreche.dev

Portfolio for **Luis Reche**, Applied AI Engineer.

One scroll-driven page on a flat cream background: a title page with the statement, then experience, projects, stack, education and contact. A log in the margin stamps one line per shipped product as the reader passes it. Content lives in `src/data/portfolio.ts`, the scroll kit in `src/scroll/` (copied in, not edited) and the plan behind the page in `docs/scroll-plan.md`.

`vite build` prerenders the home page into `index.html`, so the copy is in the HTML before any JavaScript runs.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- React Router

## Blog

Each post is a Markdown file in `content/blog/`, and its file name is the URL. The front matter takes `title`, `description`, `date` (YYYY-MM-DD) and `draft`. `blog-plugin.ts` turns the posts into plain HTML under `/blog/` at build time and adds the published ones to the sitemap and `llms.txt`.

A post with `draft: true` shows in `npm run dev`, in Vercel previews and with `BLOG_DRAFTS=1 npm run build`, never in production. The build fails if a published post still has a `**LUIS:**` note. The Blog link on the home page appears with the first published post.

## Commands

```bash
npm install
npm run dev
npm run build
npm run typecheck
npm run lint
```

## Analytics

Umami is optional. Copy `.env.example` to `.env` and set both `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SCRIPT_URL` from the Umami dashboard Tracking code. The deferred tracker is injected only when both variables are non-empty, so local development without them makes no analytics requests.

## Content

- CV source: `public/cv/index.html`. It is served as a web page at `/cv/` and printed to two A4 pages with headless Chrome into both PDF paths below. Its screen styles sit in `@media screen`, so they do not reach the PDF
- CV: `public/Luis-Reche-Applied-AI-Engineer-CV.pdf` (same file also at `public/luis-reche-cv.pdf` so older links keep working)
- Command palette: `⌘K` / `Ctrl+K`
