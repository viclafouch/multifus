import { defineConfig } from 'oxfmt'
import { oxfmtConfig } from '@viclafouch/oxc-config/formatting'

export default defineConfig({
  ...oxfmtConfig,
  ignorePatterns: [
    ...oxfmtConfig.ignorePatterns,
    // Written by TanStack Router
    'apps/website/src/routeTree.gen.ts',
    // `tauri add` edits the manifest and the capabilities with its own layout
    'apps/desktop/src-tauri/**'
  ]
})
