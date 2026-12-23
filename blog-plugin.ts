import { readFileSync, readdirSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { marked } from 'marked'
import { createServer } from 'vite'
import type { Plugin, ViteDevServer } from 'vite'
import type { Post } from './src/blog/post'

const SITE = 'https://luisreche.dev'
const POSTS_DIR = path.join(import.meta.dirname, 'content/blog')
const FIELDS = new Set(['title', 'description', 'date', 'draft'])
// Marks a gap Luis has to fill in. A post that still has one cannot be published.
const GAP = '**LUIS:**'

type Pages = {
  readonly renderIndex: (posts: readonly Post[]) => string
  readonly renderPost: (post: Post) => string
}

function parsePost(file: string): Post {
  const fail = (reason: string): never => {
    throw new Error(`content/blog/${file}: ${reason}`)
  }
  const slug = file.replace(/\.md$/, '')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('the file name must be kebab-case, it is the URL')
  const source = readFileSync(path.join(POSTS_DIR, file), 'utf8').replaceAll('\r\n', '\n')
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source)
  if (!match) return fail('front matter is missing')
  const [, head = '', body = ''] = match
  const fields = new Map<string, string>()
  for (const line of head.split('\n')) {
    const colon = line.indexOf(':')
    const name = line.slice(0, colon).trim()
    if (colon < 0 || !FIELDS.has(name)) fail(`unknown front matter line "${line}"`)
    fields.set(name, line.slice(colon + 1).trim())
  }
  const title = fields.get('title') || fail('title is missing')
  const description = fields.get('description') || fail('description is missing')
  const date = fields.get('date') ?? ''
  const parsed = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) fail('date must be YYYY-MM-DD')
  const draftField = fields.get('draft') ?? 'false'
  if (draftField !== 'true' && draftField !== 'false') fail('draft must be true or false')
  const draft = draftField === 'true'
  if (!draft && body.includes(GAP)) fail(`it still has a ${GAP} note to fill in`)
  return { slug, title, description, date, draft, html: marked.parse(body, { async: false }) }
}

/** Every post that may be shown, newest first. */
export function loadPosts(includeDrafts: boolean): Post[] {
  return readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map(parsePost)
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

/** Drafts show in Vercel previews and with BLOG_DRAFTS=1, never in production. */
export function draftsInBuild(): boolean {
  return process.env.VERCEL_ENV === 'preview' || process.env.BLOG_DRAFTS === '1'
}

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

async function loadPages(server: ViteDevServer): Promise<Pages> {
  return (await server.ssrLoadModule('/src/blog/render.ts')) as Pages
}

// Blog pages are plain HTML with the site's stylesheet. The one script applies the theme saved on the home page.
function document(markup: string, stylesheet: string, post?: Post): string {
  const title = escapeHtml(post ? `${post.title} | Luis Reche` : 'Blog | Luis Reche')
  const heading = escapeHtml(post ? post.title : 'Blog | Luis Reche')
  const description = escapeHtml(
    post ? post.description : 'Luis Reche on building AI agents for companies: MCP, permissions, approvals and evaluation.',
  )
  const url = post ? `${SITE}/blog/${post.slug}/` : `${SITE}/blog/`
  const structured = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        inLanguage: 'en',
        mainEntityOfPage: url,
        image: `${SITE}/og-image.png`,
        author: { '@type': 'Person', name: 'Luis Reche', url: SITE },
      }
    : { '@context': 'https://schema.org', '@type': 'Blog', name: 'Luis Reche', url, inLanguage: 'en' }
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="author" content="Luis Lucas Reche" />${post?.draft ? '\n    <meta name="robots" content="noindex" />' : ''}
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="${post ? 'article' : 'website'}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${heading}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <meta property="og:site_name" content="Luis Reche" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#faf8f3" />
    <script>
      try {
        if (localStorage.getItem('theme') === 'dark') {
          document.documentElement.classList.add('dark');
          document.querySelector('meta[name="theme-color"]').content = '#141413';
        }
      } catch (e) {}
    </script>
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${stylesheet}" />
    <script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>
  </head>
  <body>
    ${markup}
  </body>
</html>
`
}

async function replaceIn(file: string, search: string, replacement: string): Promise<void> {
  const text = await readFile(file, 'utf8')
  if (!text.includes(search)) throw new Error(`blog: "${search}" not found in ${file}`)
  await writeFile(file, text.replace(search, () => replacement))
}

// Writes /blog/ and one page per post, then lists the published ones in the sitemap and llms.txt.
function blogBuild(): Plugin {
  let outDir = 'dist'
  let stylesheet = ''
  return {
    name: 'blog-build',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    writeBundle(_options, bundle) {
      stylesheet = Object.keys(bundle).find((file) => file.endsWith('.css')) ?? ''
    },
    async closeBundle() {
      const posts = loadPosts(draftsInBuild())
      if (posts.length === 0 || stylesheet === '') return
      const server = await createServer({
        server: { middlewareMode: true },
        appType: 'custom',
        logLevel: 'error',
        // The server renders once and closes; a dependency scan would still be running and log an error.
        optimizeDeps: { noDiscovery: true },
      })
      try {
        const { renderIndex, renderPost } = await loadPages(server)
        const write = async (dir: string, html: string): Promise<void> => {
          await mkdir(path.join(outDir, dir), { recursive: true })
          await writeFile(path.join(outDir, dir, 'index.html'), html)
        }
        await write('blog', document(renderIndex(posts), `/${stylesheet}`))
        for (const post of posts) await write(`blog/${post.slug}`, document(renderPost(post), `/${stylesheet}`, post))
      } finally {
        await server.close()
      }

      const published = posts.filter((post) => !post.draft)
      const newest = published[0]
      if (!newest) return
      const urls = [{ loc: `${SITE}/blog/`, date: newest.date }].concat(
        published.map((post) => ({ loc: `${SITE}/blog/${post.slug}/`, date: post.date })),
      )
      const entries = urls.map(({ loc, date }) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${date}</lastmod>\n  </url>\n`)
      await replaceIn(path.join(outDir, 'sitemap.xml'), '</urlset>', `${entries.join('')}</urlset>`)
      const list = published.map((post) => `- [${post.title}](${SITE}/blog/${post.slug}/): ${post.description}`)
      await replaceIn(path.join(outDir, 'llms.txt'), '## Contact', `## Blog\n\n${list.join('\n')}\n\n## Contact`)
    },
  }
}

// Serves the same pages in `npm run dev`, drafts included, and reloads when a post changes.
function blogDev(): Plugin {
  return {
    name: 'blog-dev',
    apply: 'serve',
    configureServer(server) {
      if (server.config.server.middlewareMode) return
      server.watcher.add(POSTS_DIR)
      server.watcher.on('all', (_event, file) => {
        if (file.startsWith(POSTS_DIR)) server.ws.send({ type: 'full-reload' })
      })
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0] ?? ''
        const match = /^\/blog(?:\/([a-z0-9-]+))?\/?$/.exec(url)
        if (!match) return next()
        const respond = async (): Promise<void> => {
          const posts = loadPosts(true)
          const post = posts.find(({ slug }) => slug === match[1])
          if (match[1] !== undefined && !post) return next()
          const { renderIndex, renderPost } = await loadPages(server)
          const html = document(post ? renderPost(post) : renderIndex(posts), '/src/index.css', post)
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, html))
        }
        respond().catch(next)
      })
    },
  }
}

export function blog(): Plugin[] {
  return [blogBuild(), blogDev()]
}
