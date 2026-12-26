import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { LANGUAGES } from '../src/constants/languages.ts'
import {
  CLIENT,
  type DeliveredPage,
  complain,
  metasOf,
  namedOf
} from './delivered-page.ts'

const TITLE_CEILING = 65

const OG_IMAGE =
  /<meta[^>]*property="og:image"[^>]*content="(?<address>[^"]+)"/u

const TITLE = /<title>(?<title>[^<]*)<\/title>/u

const titles = new Map<string, string>()

const descriptions = new Map<string, string>()

type RememberOnceParams = Readonly<{
  kept: Map<string, string>
  value: string
  pathname: string
  what: string
}>

const rememberOnce = ({ kept, value, pathname, what }: RememberOnceParams) => {
  const taken = kept.get(value)

  if (taken === undefined) {
    kept.set(value, pathname)

    return
  }

  complain(pathname, `the same ${what} as ${taken}`)
}

export const checkTitle = ({ pathname, html }: DeliveredPage) => {
  const title = TITLE.exec(html)?.groups?.title

  if (title === undefined) {
    complain(pathname, 'no title')

    return
  }

  if (title.length > TITLE_CEILING) {
    complain(
      pathname,
      `a title of ${title.length} signs, more than ${TITLE_CEILING}`
    )
  }

  rememberOnce({ kept: titles, value: title, pathname, what: 'title' })
}

const METAS_WANTED = [
  'theme-color',
  'color-scheme',
  'author',
  'twitter:title',
  'twitter:description',
  'twitter:image',
  'twitter:site'
] as const satisfies readonly string[]

export const checkMetas = ({ pathname, html }: DeliveredPage) => {
  const promise = namedOf(html, 'description')

  if (promise !== null) {
    rememberOnce({
      kept: descriptions,
      value: promise,
      pathname,
      what: 'description'
    })
  }

  const crawl = namedOf(html, 'robots')

  if (crawl === null || !crawl.includes('max-image-preview:large')) {
    complain(pathname, 'no large preview allowed to the crawler')
  }

  for (const wanted of METAS_WANTED) {
    if (namedOf(html, wanted) === null) {
      complain(pathname, `no ${wanted}`)
    }
  }
}

export const checkLocales = ({ pathname, html }: DeliveredPage) => {
  const [spoken] = metasOf({ html, key: 'property', value: 'og:locale' })

  if (spoken === undefined || !/^[a-z]{2}_[A-Z]{2}$/u.test(spoken)) {
    complain(pathname, `og:locale reads ${spoken}, not a language and a land`)
  }

  const others = metasOf({
    html,
    key: 'property',
    value: 'og:locale:alternate'
  })

  if (others.length !== LANGUAGES.length - 1) {
    complain(
      pathname,
      `${others.length} other locales named instead of ${LANGUAGES.length - 1}`
    )
  }

  if (!html.includes('hrefLang="x-default"')) {
    complain(pathname, 'no x-default')
  }

  if (!/<html lang="(?:fr|en|es)">/u.test(html)) {
    complain(pathname, 'no language on the html tag')
  }
}

export const checkHead = ({ pathname, html }: DeliveredPage) => {
  if (!html.includes('rel="expect"')) {
    complain(pathname, 'no render expectation for the transition')
  }

  if (!html.includes('rel="canonical"')) {
    complain(pathname, 'no canonical address')
  }

  if (!/<link[^>]*rel="preload"[^>]*as="font"/u.test(html)) {
    complain(pathname, 'the carved font is not preloaded')
  }

  if (!html.includes('content="summary_large_image"')) {
    complain(pathname, 'the Twitter card is not in large format')
  }

  const drawn = OG_IMAGE.exec(html)?.groups?.address

  if (drawn === undefined) {
    complain(pathname, 'no Open Graph image')
  } else if (!existsSync(join(CLIENT, new URL(drawn).pathname))) {
    complain(pathname, `the image ${drawn} is not delivered`)
  }
}
