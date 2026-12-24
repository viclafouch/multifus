import { defineConfig } from 'oxlint'
import {
  createNodeFilesOverride,
  hooks,
  imports,
  jsxA11y,
  react,
  tanstackStart,
  testingLibrary,
  turbo,
  typescript,
  vitest
} from '@viclafouch/oxc-config'

const FILES_RUN_BY_NODE = [
  '.claude/skills/*/scripts/**',
  'apps/*/scripts/**',
  'apps/website/vite.config.ts',
  'apps/website/src/@types/{language,media,page,system}.ts',
  'apps/website/src/constants/{ink,languages,og,pages,site}.ts',
  'apps/website/src/helpers/{page,release}.ts'
]

const TESTS_THAT_READ_THE_RUST_SOURCE = [
  'apps/desktop/src/{dmg,webview}.test.ts',
  'apps/desktop/src/constants/{onboarding,runes,world}.test.ts',
  'apps/desktop/src/lib/multifus.test.ts'
]

const FILES_OUTSIDE_SOURCE_ALIAS = [
  ...FILES_RUN_BY_NODE,
  ...TESTS_THAT_READ_THE_RUST_SOURCE,
  'packages/*/src/**'
]

const PUBLISHED_COLOR_COEFFICIENTS = ['**/*-matrices.fixture.ts']

export default defineConfig({
  extends: [
    typescript,
    react,
    hooks,
    jsxA11y,
    tanstackStart,
    turbo,
    vitest,
    testingLibrary,
    imports
  ],
  ignorePatterns: [
    'apps/website/src/routeTree.gen.ts',
    'apps/desktop/src-tauri/**'
  ],
  rules: {
    'viclafouch/app-folders': 'off'
  },
  overrides: [
    createNodeFilesOverride(FILES_RUN_BY_NODE),
    {
      files: FILES_OUTSIDE_SOURCE_ALIAS,
      rules: {
        'import/no-relative-parent-imports': 'off'
      }
    },
    {
      files: PUBLISHED_COLOR_COEFFICIENTS,
      rules: {
        'no-magic-numbers': 'off'
      }
    }
  ]
})
