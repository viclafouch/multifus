import { defineConfig } from 'oxfmt'
import { oxfmtConfig } from '@viclafouch/oxc-config/formatting'

export default defineConfig({
  ...oxfmtConfig,
  sortTailwindcss: {
    stylesheet: './apps/desktop/src/index.css',
    functions: ['cn', 'cva']
  },
  overrides: [
    // The site has its own theme, and the one above also sorts `packages/`
    {
      files: ['apps/website/**'],
      options: {
        sortTailwindcss: {
          stylesheet: './apps/website/src/styles.css',
          functions: ['cn', 'cva']
        }
      }
    }
  ],
  ignorePatterns: [
    ...oxfmtConfig.ignorePatterns,
    // Written by TanStack Router
    'apps/website/src/routeTree.gen.ts',
    // `tauri add` edits the manifest and the capabilities with its own layout
    'apps/desktop/src-tauri/**'
  ]
})
