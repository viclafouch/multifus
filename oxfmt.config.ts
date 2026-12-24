import { defineConfig } from 'oxfmt'
import { oxfmtConfig } from '@viclafouch/oxc-config/formatting'

export default defineConfig({
  ...oxfmtConfig,
  ignorePatterns: [
    'apps/website/src/routeTree.gen.ts',
    'apps/desktop/src-tauri/**',
    '**/*.md'
  ]
})
