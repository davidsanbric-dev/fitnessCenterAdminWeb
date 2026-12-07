import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Standalone Vitest config for the pure logic under `app/` (CRUD engine helpers,
// polling, i18n dictionaries). It does not boot Nuxt — these are framework-free
// units — but mirrors the `~`/`@` aliases so imports match app code.
const appDir = fileURLToPath(new URL('./app', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '~': appDir,
      '@': appDir,
    },
  },
  test: {
    environment: 'node',
    include: ['test/**/*.{test,spec}.ts'],
  },
})
