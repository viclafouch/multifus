import path from 'node:path'
import process from 'node:process'
import { defineConfig } from 'vitest/config'
import { lingui } from '@lingui/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const host = process.env.TAURI_DEV_HOST ?? ''
const isRemoteHost = host !== ''

const OLDEST_WEBVIEW = 'safari16.4'

export default defineConfig({
  plugins: [
    lingui({
      macroTransform: true,
      failOnMissing: true,
      failOnCompileError: true
    }),
    react({ compiler: { reportDiagnostics: true } }),
    tailwindcss()
  ],

  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    }
  },

  build: {
    target: OLDEST_WEBVIEW,
    rolldownOptions: {
      input: {
        main: path.resolve(import.meta.dirname, './index.html'),
        banner: path.resolve(import.meta.dirname, './banner.html'),
        wheel: path.resolve(import.meta.dirname, './wheel.html'),
        runeTable: path.resolve(import.meta.dirname, './rune-table.html'),
        notes: path.resolve(import.meta.dirname, './notes.html')
      }
    }
  },

  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: isRemoteHost ? host : false,
    fs: { strict: 'extended' },
    ws: isRemoteHost
      ? {
          protocol: 'ws',
          host,
          port: 1421
        }
      : undefined,
    watch: {
      ignored: ['**/src-tauri/**']
    }
  },

  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    globals: true,
    environment: 'jsdom',
    pool: 'vmThreads',
    globalSetup: ['./src/test/global-setup.ts'],
    setupFiles: ['./src/test/setup.ts'],
    mockReset: true,
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    silent: false,
    expect: { requireAssertions: true },
    sequence: { shuffle: { files: true, tests: true } }
  }
})
