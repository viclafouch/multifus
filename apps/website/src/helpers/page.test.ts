import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Language } from '@/@types/language'
import type { PageId } from '@/@types/page'
import { LANGUAGES } from '@/constants/languages'
import { OG_IMAGE } from '@/constants/og'
import { PAGES, PAGE_IDS } from '@/constants/pages'
import { HOST } from '@/env'
import {
  alternateRefsOf,
  everyPage,
  matchHasPlate,
  ogPathOf,
  pageOf,
  pathOf
} from '@/helpers/page'

const LINKS_FILE = resolve(
  import.meta.dirname,
  '../../../desktop/src-tauri/src/app/links.rs'
)

describe('pathOf', () => {
  it('leaves French at the root', () => {
    expect(pathOf({ page: 'home', language: 'fr' })).toBe('/')
    expect(pathOf({ page: 'wheel', language: 'fr' })).toBe(
      '/roue-des-personnages'
    )
  })

  it('prefixes English and Spanish', () => {
    expect(pathOf({ page: 'home', language: 'en' })).toBe('/en')
    expect(pathOf({ page: 'wheel', language: 'en' })).toBe(
      '/en/character-wheel'
    )
    expect(pathOf({ page: 'wheel', language: 'es' })).toBe(
      '/es/rueda-de-personajes'
    )
  })
})

describe('pageOf', () => {
  it('refuses the address of another language', () => {
    expect(pageOf({ slug: 'character-wheel', language: 'fr' })).toBeNull()
  })

  it('goes round from pathOf, in the three languages', () => {
    for (const language of LANGUAGES) {
      for (const page of PAGE_IDS) {
        const slug = PAGES[page].slugs[language]

        expect(pageOf({ slug, language })).toBe(page)
      }
    }
  })
})

describe('ogPathOf', () => {
  const drawn = OG_IMAGE.extension

  it('files the image under its language', () => {
    expect(ogPathOf({ page: 'wheel', language: 'fr' })).toBe(
      `/og/fr/roue-des-personnages.${drawn}`
    )
    expect(ogPathOf({ page: 'wheel', language: 'es' })).toBe(
      `/og/es/rueda-de-personajes.${drawn}`
    )
  })

  it('names the three home pages', () => {
    expect(ogPathOf({ page: 'home', language: 'fr' })).toBe(
      `/og/fr/index.${drawn}`
    )
    expect(ogPathOf({ page: 'home', language: 'en' })).toBe(
      `/og/en/index.${drawn}`
    )
  })
})

const FEATURE_LOOP_PATHS = [
  '/autofocus',
  '/roue-des-personnages',
  '/deplacement-rapide',
  '/tableau-des-runes',
  '/messages-prives',
  '/notes'
]

describe('matchHasPlate', () => {
  it('counts the six feature pages that carry a loop', () => {
    const carried = FEATURE_LOOP_PATHS.filter((path) => {
      return matchHasPlate(path)
    })

    expect(carried).toStrictEqual(FEATURE_LOOP_PATHS)
  })

  it('counts the three home pages, which carry the trailer in the same plate', () => {
    expect(matchHasPlate('/')).toBe(true)
    expect(matchHasPlate('/en')).toBe(true)
    expect(matchHasPlate('/es')).toBe(true)
  })

  it('sets aside the pages that show no loop', () => {
    expect(matchHasPlate('/comparatif')).toBe(false)
    expect(matchHasPlate('/telecharger')).toBe(false)
    expect(matchHasPlate('/journal')).toBe(false)
    expect(matchHasPlate('/ankama')).toBe(false)
    expect(matchHasPlate('/mentions-legales')).toBe(false)
  })
})

describe('everyPage', () => {
  it('gives one address per page and per language', () => {
    const paths = everyPage().map(({ path }) => {
      return path
    })

    expect(paths).toHaveLength(PAGE_IDS.length * LANGUAGES.length)
    expect(new Set(paths).size).toBe(paths.length)
  })
})

describe('alternateRefsOf', () => {
  it('names the three languages and the default', () => {
    expect(alternateRefsOf({ page: 'wheel', origin: HOST })).toStrictEqual([
      { hreflang: 'fr', href: `${HOST}/roue-des-personnages` },
      { hreflang: 'en', href: `${HOST}/en/character-wheel` },
      { hreflang: 'es', href: `${HOST}/es/rueda-de-personajes` },
      {
        hreflang: 'x-default',
        href: `${HOST}/roue-des-personnages`
      }
    ])
  })
})

const RUST_LANGUAGES = {
  fr: 'Fr',
  en: 'En',
  es: 'Es'
} as const satisfies Record<Language, string>

const RUST_SITE_PAGES = [
  { variant: 'Journal', page: 'journal' },
  { variant: 'Ankama', page: 'ankama' },
  { variant: 'Legal', page: 'legal' }
] as const satisfies readonly { variant: string; page: PageId }[]

type CaptureOfParams = Readonly<{
  source: string
  pattern: string
}>

const captureOf = ({ source, pattern }: CaptureOfParams) => {
  return new RegExp(pattern, 'u').exec(source)?.groups?.captured
}

type SlugWrittenForParams = Readonly<{
  links: string
  variant: (typeof RUST_SITE_PAGES)[number]['variant']
  language: Language
}>

const slugWrittenFor = ({ links, variant, language }: SlugWrittenForParams) => {
  const arms = captureOf({
    source: links,
    pattern: `Self::${variant} => site_page\\(match language \\{(?<captured>[^}]*)\\}`
  })

  return captureOf({
    source: arms ?? '',
    pattern: `Language::${RUST_LANGUAGES[language]} => "(?<captured>[^"]*)"`
  })
}

describe('the site addresses written in Rust', () => {
  const links = readFileSync(LINKS_FILE, 'utf8')

  it('starts from the host the site is served on', () => {
    expect(
      captureOf({
        source: links,
        pattern: 'const SITE_URL: &str = "(?<captured>[^"]+)"'
      })
    ).toBe(HOST)
  })

  it('match the pages the site serves, in the three languages', () => {
    for (const { variant, page } of RUST_SITE_PAGES) {
      for (const language of LANGUAGES) {
        const written = slugWrittenFor({ links, variant, language })

        expect(written).toBe(pathOf({ page, language }).slice(1))
      }
    }
  })
})
