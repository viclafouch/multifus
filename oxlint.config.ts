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
    // Written by TanStack Router
    'apps/website/src/routeTree.gen.ts'
  ],
  rules: {
    // The folders of src/ are older than the rule: helpers, screens, @types, og
    'viclafouch/app-folders': 'off'
  },
  overrides: [
    createNodeFilesOverride(FILES_RUN_BY_NODE),
    {
      // The `@/` alias of tsconfig.json does not reach them: Node.js does not read it, and src-tauri/ and packages/ are outside the src/ it points to
      files: FILES_OUTSIDE_SOURCE_ALIAS,
      rules: {
        'import/no-relative-parent-imports': 'off'
      }
    },
    {
      // Node.js gives execFile its own promisified form, and the rule compares the callback one
      files: ['.claude/skills/make-loop/scripts/run-tool.ts'],
      rules: {
        'typescript/strict-void-return': 'off'
      }
    },
    {
      // The coefficients come as they are from the works that published them
      files: PUBLISHED_COLOR_COEFFICIENTS,
      rules: {
        'no-magic-numbers': 'off'
      }
    }
  ]
})
