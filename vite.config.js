import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'

// تطوير فقط («صمّم متجرك» Beta): «نشر» في المحرر يكتب ملف الإعدادات الذي يقرؤه المتجر المحلي
// (DEV_SITE_FILE في mdstore-store) — بديل مؤقت حتى يصير النشر إلى R2 عبر الـ API. لا أثر له في البناء.
const DEV_SITE_FILE = process.env.DEV_SITE_FILE || resolve(import.meta.dirname, '../mdstore-editor-puck/.dev-site.json')
function devSitePublish() {
  return {
    name: 'mds-dev-site',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/site', (req, res) => {
        if (req.method === 'GET') {
          try { res.setHeader('Content-Type', 'application/json'); res.end(readFileSync(DEV_SITE_FILE, 'utf8')) } catch { res.statusCode = 404; res.end('{}') }
          return
        }
        if (req.method !== 'PUT') { res.statusCode = 405; res.end(); return }
        let body = ''
        req.on('data', (c) => { body += c; if (body.length > 2_000_000) req.destroy() })
        req.on('end', () => {
          try {
            const site = JSON.parse(body)
            if (!site?.pages?.home) throw new Error('bad site')
            writeFileSync(DEV_SITE_FILE, JSON.stringify(site))
            res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ ok: true }))
          } catch (e) { res.statusCode = 400; res.end(JSON.stringify({ ok: false, error: String(e.message || e) })) }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devSitePublish(),
  ],
})
