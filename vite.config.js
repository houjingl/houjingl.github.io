import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Keep the published CV as the source of truth while the prototype lives on its own branch.
export default defineConfig({
  base: './',
  server: { host:'127.0.0.1', fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/work/**','**/private/**']} },
  plugins: [{
    name: 'portfolio-sections',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const page = readFileSync('docs/index.html', 'utf8')
        const start = page.indexOf('<section class="row" id="about">')
        const end = page.indexOf('</main>', start)
        if (start < 0 || end < 0) throw new Error('Missing portfolio sections')
        return html.replace('<!-- PROFILE -->', page.slice(start,end))
      }
    }
  }],
  build: { assetsInlineLimit: 100000, target: 'es2022', chunkSizeWarningLimit: 650 }
})
