import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/*
 * GitHub Pages has no server side routing: a deep link such as /dividend is a
 * real 404 because no such file exists. Pages serves 404.html for anything it
 * cannot find, so a copy of index.html there hands the request back to the SPA
 * and React Router takes it from the URL. One copy covers every route.
 */
function spaFallback(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'spa-404-fallback',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    closeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir)
      const index = path.join(outDir, 'index.html')
      if (fs.existsSync(index)) {
        fs.copyFileSync(index, path.join(outDir, '404.html'))
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  /*
   * A project site lives under /<repo>/, a user site and a custom domain live
   * at /. The deploy workflow works out which and passes it in; local builds
   * stay at the root.
   */
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss(), spaFallback()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
