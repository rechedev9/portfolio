import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'
import type { Plugin } from 'vite'

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function escapeAttribute(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}

// Adds Umami and public/analytics.js to every page of the build: home, 404, blog and CV.
// Without both env vars nothing is added, so local builds stay silent.
export function umamiAnalytics(): Plugin {
  let websiteId = ''
  let scriptUrl = ''
  let outDir = 'dist'
  return {
    name: 'umami-analytics',
    apply: 'build',
    configResolved(config) {
      const env = loadEnv(config.mode, config.envDir, 'VITE_')
      websiteId = env.VITE_UMAMI_WEBSITE_ID?.trim() ?? ''
      scriptUrl = env.VITE_UMAMI_SCRIPT_URL?.trim() ?? ''
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle: {
      // After the plugins that write 404.html and the blog.
      order: 'post',
      sequential: true,
      async handler() {
        if (websiteId === '' && scriptUrl === '') return
        if (websiteId === '' || !isHttpUrl(scriptUrl)) {
          this.warn('analytics is off: set both VITE_UMAMI_WEBSITE_ID and a valid VITE_UMAMI_SCRIPT_URL')
          return
        }
        // The commit ties every visit (tag) and every error (release) to the version that was live.
        const release = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local'
        const attributes = {
          src: scriptUrl,
          'data-website-id': websiteId,
          // Previews and local builds load the script but send nothing.
          'data-domains': 'luisreche.dev,www.luisreche.dev',
          'data-tag': release,
          'data-release': release,
          'data-performance': 'true',
          'data-errors': 'true',
          'data-exclude-hash': 'true',
        }
        const list = Object.entries(attributes).map(([name, value]) => `${name}="${escapeAttribute(value)}"`)
        // async: a slow or blocked Umami must not hold back the page.
        const tags = `<script defer src="/analytics.js"></script>\n    <script async ${list.join(' ')}></script>\n  `
        for (const file of await readdir(outDir, { recursive: true })) {
          if (!file.endsWith('.html')) continue
          const target = path.join(outDir, file)
          const html = await readFile(target, 'utf8')
          // The Google verification file has no head.
          if (html.includes('</head>')) await writeFile(target, html.replace('</head>', () => `${tags}</head>`))
        }
      },
    },
  }
}
