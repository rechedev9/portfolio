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

Umami measures every page: home, blog, CV and 404. Set `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SCRIPT_URL` (from the Tracking code in the Umami dashboard) in Vercel. `analytics-plugin.ts` adds the scripts at build time; without both values it adds nothing. Only luisreche.dev sends data, so previews and local builds never count.

The tracker needs Umami 3.5 or later. It sends page views with their source, Core Web Vitals and uncaught errors, all marked with the commit that was live (`tag` and `release`). `public/analytics.js` adds these events:

| Event | Sent when | Data |
| --- | --- | --- |
| `cv-download`, `cv-open`, `cv-print` | The PDF link, the CV page link or the print dialog is used | `from` |
| `contact-email`, `contact-linkedin`, `contact-github` | A contact link is clicked | `from` |
| `contact-email-copy` | A selection with the address is copied | |
| `link-open` | Any other external link is clicked, projects included | `from`, `link` |
| `blog-open` | A link to the blog or a post is clicked | `from`, `page` |
| `post-read` | A reader reaches 25, 50, 75 or 100% of a post | `percent` |
| `section-view` | A home section reaches the middle of the screen, once per visit to the page | `section` |
| `page-time` | The page is hidden or closed | `seconds` since the last send, `depth` in % |
| `palette-open`, `page-not-found` | The command palette opens, or a wrong URL is visited | `path` |

`from` is the part of the page the link was in. A PDF opened straight from another site is not counted, because no script runs in it.

To leave your own visits out, open `https://luisreche.dev/?umami=off` once in each browser. `?umami=on` undoes it. For links you share, add `?utm_source=linkedin&utm_campaign=name` and Umami will separate them.

## Content

- CV source: `public/cv/index.html`. It is served as a web page at `/cv/` and printed to two A4 pages with headless Chrome into both PDF paths below. Its screen styles sit in `@media screen`, so they do not reach the PDF
- CV: `public/Luis-Reche-Applied-AI-Engineer-CV.pdf` (same file also at `public/luis-reche-cv.pdf` so older links keep working)
- Command palette: `⌘K` / `Ctrl+K`
