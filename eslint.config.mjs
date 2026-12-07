// Flat ESLint config using Nuxt's shared rule set. Kept standalone (not wired
// through the @nuxt/eslint module) so it never affects `nuxt dev`/`build`.
import { createConfigForNuxt } from '@nuxt/eslint-config/flat'

export default createConfigForNuxt()
  .append({
    ignores: [
      '.nuxt/**',
      '.output/**',
      'node_modules/**',
      'dist/**',
      'app/.nuxt/**',
      // Stale tooling worktrees — not source we maintain.
      '.kilo/**',
    ],
  })
  .append({
    // Nuxt pages and layouts are addressed by single-word file names by
    // convention; the multi-word component-name rule is a known false positive.
    files: ['app/pages/**/*.vue', 'app/layouts/**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  })
  .append({
    files: ['**/*.vue'],
    rules: {
      // Vue 3 allows multiple root nodes (fragments); this Vue-2-era rule does
      // not apply. The codebase uses fragment roots intentionally.
      'vue/no-multiple-template-root': 'off',
    },
  })
