import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { lingui, linguiTransformerBabelPreset } from '@lingui/vite-plugin'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import type { Language } from './src/@types/language.ts'
import type { PageId } from './src/@types/page.ts'
import { LANGUAGES } from './src/constants/languages.ts'
import {
  LOST_FILE,
  LOST_PATH,
  RELEASES,
  ROBOTS_PATH
} from './src/constants/site.ts'
import { alternateRefsOf, everyPage, llmsPathOf } from './src/helpers/page.ts'
import { latestRelease } from './src/helpers/release.ts'

type StartPage = NonNullable<
  NonNullable<Parameters<typeof tanstackStart>[0]>['pages']
>[number]

const ASIDE_PAGES = [
  {
    path: LOST_PATH,
    sitemap: { exclude: true },
    prerender: { enabled: true, outputPath: LOST_FILE }
  },
  {
    path: ROBOTS_PATH,
    sitemap: { exclude: true },
    prerender: { enabled: true, outputPath: ROBOTS_PATH }
  },
  ...LANGUAGES.map((language) => {
    return {
      path: llmsPathOf(language),
      sitemap: { exclude: true },
      prerender: { enabled: true, outputPath: llmsPathOf(language) }
    }
  })
] satisfies readonly StartPage[]

const LOOPBACK_THAT_THE_PRERENDER_REACHES_ON_WINDOWS = '127.0.0.1'

export const SOURCE_ALIAS = {
  '@': path.resolve(import.meta.dirname, './src')
}

export const SOURCE_PLUGINS = [
  babel({ presets: [linguiTransformerBabelPreset()] }),
  react({ compiler: true }),
  lingui({ failOnMissing: true, failOnCompileError: true })
]

const CHANGELOG_DIR = path.resolve(import.meta.dirname, '..', 'desktop')

const changelogOf = (language: Language) => {
  return readFileSync(
    path.join(CHANGELOG_DIR, `CHANGELOG.${language}.md`),
    'utf8'
  )
}

const everyChangelog = () => {
  return {
    fr: changelogOf('fr'),
    en: changelogOf('en'),
    es: changelogOf('es')
  } satisfies Record<Language, string>
}

const siteWrittenOn = () => {
  try {
    const day = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', 'src'],
      { cwd: import.meta.dirname, encoding: 'utf8' }
    ).trim()

    return day === '' ? null : day
  } catch {
    return null
  }
}

type SitemapOfParams = Readonly<{
  page: PageId
  origin: string
  day: string | null
}>

const sitemapOf = ({ page, origin, day }: SitemapOfParams) => {
  const alternateRefs = alternateRefsOf({ page, origin })

  return day === null ? { alternateRefs } : { alternateRefs, lastmod: day }
}

const originOf = (mode: string) => {
  const { VITE_SITE_URL } = loadEnv(mode, import.meta.dirname, 'VITE_')
  const siteUrl = VITE_SITE_URL === undefined ? null : URL.parse(VITE_SITE_URL)

  if (siteUrl === null) {
    throw new Error(
      `VITE_SITE_URL missing or invalid for mode ${mode}: add it to the .env of the site`
    )
  }

  return siteUrl.origin
}

const releaseFor = async (mode: string) => {
  if (mode === 'test') {
    return null
  }

  const release = await latestRelease()
  const said =
    release === null
      ? `no published release yet, both packages point at ${RELEASES}`
      : `release ${release.version} taken from ${release.packages.macos} and ${release.packages.windows}`

  process.stdout.write(`${said}\n`)

  return release
}

export default defineConfig(async ({ mode }) => {
  const origin = originOf(mode)
  const day = siteWrittenOn()
  const release = await releaseFor(mode)

  return {
    define: {
      __RELEASE__: JSON.stringify(release),
      __WRITTEN_ON__: JSON.stringify(day),
      __CHANGELOG__: JSON.stringify(everyChangelog())
    },
    plugins: [
      tanstackStart({
        prerender: {
          enabled: true,
          autoStaticPathsDiscovery: false,
          crawlLinks: false,
          failOnError: true
        },
        pages: [
          ...everyPage().map(({ page, path: route }) => {
            return {
              path: route,
              prerender: { enabled: true },
              sitemap: sitemapOf({ page, origin, day })
            }
          }),
          ...ASIDE_PAGES
        ],
        sitemap: {
          enabled: true,
          host: origin
        }
      }),
      tailwindcss(),
      ...SOURCE_PLUGINS
    ],
    resolve: {
      alias: SOURCE_ALIAS
    },
    server: {
      port: Number(new URL(originOf('development')).port),
      strictPort: true
    },
    preview: {
      host: LOOPBACK_THAT_THE_PRERENDER_REACHES_ON_WINDOWS
    },
    test: {
      include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      pool: 'vmThreads',
      mockReset: true
    }
  }
})
