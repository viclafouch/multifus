import { defineConfig } from '@lingui/cli'
import { formatter } from '@lingui/format-po'
import { createSwcExtractor } from '@lingui/native-tools'

export default defineConfig({
  sourceLocale: 'fr',
  locales: ['fr', 'en', 'es'],
  catalogs: [
    {
      path: '<rootDir>/src/locales/{locale}/messages',
      include: ['<rootDir>/src'],
      exclude: ['<rootDir>/src/**/*.test.ts', '<rootDir>/src/**/*.test.tsx']
    }
  ],
  extractors: [createSwcExtractor()],
  format: formatter({ lineNumbers: false })
})
