import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { z } from 'zod'
import { INK } from '../src/constants/ink.ts'
import { LANGUAGES } from '../src/constants/languages.ts'
import {
  FOLD_ANCHOR,
  LOST_FILE,
  PAST_RELEASES,
  ROBOTS_PATH
} from '../src/constants/site.ts'
import { everyPage } from '../src/helpers/page.ts'
import {
  CLIENT,
  type DeliveredPage,
  capturesOf,
  complain,
  complaints,
  fileOf,
  namedOf
} from './delivered-page.ts'
import {
  checkHead,
  checkLocales,
  checkMetas,
  checkTitle
} from './verify-head.ts'
import { checkLlms, checkMarkdown } from './verify-markdown.ts'
import { checkSchema } from './verify-schema.ts'

const SITEMAP = readFileSync(join(CLIENT, 'sitemap.xml'), 'utf8')

const SUSPENSE_ERROR = '<!--$!-->'

const SITEMAP_NAMESPACE = 'http://www.sitemaps.org/schemas/sitemap/0.9'

const TAKES_WANTED = 2

const EVERY_PAGE = everyPage()

const TAKE_PATHS = new Set(
  EVERY_PAGE.filter(({ page }) => {
    return page === 'download'
  }).map(({ path }) => {
    return path
  })
)

const kinOf = (pathname: string) => {
  const spoken = EVERY_PAGE.find(({ path }) => {
    return path === pathname
  })

  return EVERY_PAGE.filter(({ language }) => {
    return language === spoken?.language
  }).map(({ path }) => {
    return path
  })
}

const LINK_ADDRESS = /<a\b[^>]*href="([^"]*)"/gu

const takesOf = (body: string) => {
  return capturesOf(body, LINK_ADDRESS).filter((href) => {
    return href.includes('/releases') && href !== PAST_RELEASES
  })
}

const entries = capturesOf(SITEMAP, /<url>(.+?)<\/url>/gsu).map((entry) => {
  const [address] = capturesOf(entry, /<loc>([^<]+)<\/loc>/gu)

  if (address === undefined) {
    throw new Error(`a sitemap entry without its address: ${entry}`)
  }

  return { entry, url: new URL(address) }
})

const host = entries.at(0)?.url.origin

const checkRendered = (pathname: string, html: string) => {
  const body = html.slice(html.indexOf('<body>'))

  if (body.includes(SUSPENSE_ERROR)) {
    complain(pathname, 'the server render failed, the body is empty')
  }

  if (!body.includes('<h1')) {
    complain(pathname, 'no title in the delivered HTML')
  }

  if (!html.includes('name="description"')) {
    complain(pathname, 'no description')
  }

  if (!html.includes('charSet="utf-8"')) {
    complain(pathname, 'no utf-8 declared')
  }

  return body
}

const checkBody = ({ pathname, body }: DeliveredPage) => {
  if (!body.includes(`id="${FOLD_ANCHOR}"`)) {
    complain(pathname, `no ${FOLD_ANCHOR} band to wait for`)
  }

  if (!body.includes('Ankama')) {
    complain(pathname, 'neither independence nor credit of Ankama')
  }

  if (body.includes('data-offer')) {
    complain(pathname, 'the language offer is in the prerendered HTML')
  }

  const takes = takesOf(body)

  if (TAKE_PATHS.has(pathname) && takes.length < TAKES_WANTED) {
    complain(
      pathname,
      `${takes.length} packages reachable without JavaScript instead of ${TAKES_WANTED}, one per system`
    )
  }
}

const checkFlags = ({ pathname, body }: DeliveredPage) => {
  const flags = [...body.matchAll(/<a\b[^>]*>/gu)]
    .map(([tag]) => {
      return tag
    })
    .filter((tag) => {
      return tag.includes('class="ensign')
    })

  if (flags.length !== LANGUAGES.length) {
    complain(
      pathname,
      `${flags.length} flags in the language bar instead of ${LANGUAGES.length}`
    )
  }

  const lit = flags.filter((tag) => {
    return tag.includes('aria-current="page"')
  })

  if (lit.length !== 1) {
    complain(pathname, `${lit.length} flags lit instead of one`)
  }
}

const checkFooter = ({ pathname, body }: DeliveredPage) => {
  const footer = body.slice(body.lastIndexOf('<footer'))
  const led = new Set(capturesOf(footer, LINK_ADDRESS))
  const kin = kinOf(pathname)

  if (kin.length === 0) {
    complain(pathname, 'in the sitemap, and no page of the site')
  }

  const unled = kin.filter((path) => {
    return !led.has(path)
  })

  if (unled.length > 0) {
    complain(pathname, `the footer leads to no ${unled.join(', ')}`)
  }
}

for (const { url } of entries) {
  const { pathname } = url
  const html = readFileSync(fileOf(pathname), 'utf8')
  const page = { pathname, html, body: checkRendered(pathname, html) }

  checkSchema(page)
  checkTitle(page)
  checkMetas(page)
  checkLocales(page)
  checkHead(page)
  checkBody(page)
  checkFlags(page)
  checkFooter(page)
  checkMarkdown({ ...page, origin: url.origin })
}

if (host !== undefined) {
  checkLlms(host)
}

if (entries.length === 0) {
  complain('sitemap.xml', 'no address')
}

if (!SITEMAP.includes(`xmlns="${SITEMAP_NAMESPACE}"`)) {
  complain('sitemap.xml', `laid outside of ${SITEMAP_NAMESPACE}`)
}

for (const { entry, url } of entries) {
  const alternates = [...entry.matchAll(/<xhtml:link\b[^>]*>/gu)]

  if (alternates.length !== LANGUAGES.length + 1) {
    complain(
      'sitemap.xml',
      `${alternates.length} alternates on ${url.pathname} instead of ${LANGUAGES.length + 1}`
    )
  }

  if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/u.test(entry)) {
    complain('sitemap.xml', `no day of last change on ${url.pathname}`)
  }
}

const SERVED = [
  ROBOTS_PATH,
  LOST_FILE,
  '/favicon.ico',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/site.webmanifest'
] as const satisfies readonly string[]

const missing = SERVED.filter((name) => {
  return !existsSync(join(CLIENT, name))
})

for (const name of missing) {
  complain(name, 'missing from the delivered bundle')
}

if (existsSync(join(CLIENT, 'pages.json'))) {
  complain('/pages.json', 'delivered, and nobody asked for it')
}

if (!missing.includes(ROBOTS_PATH)) {
  const robots = readFileSync(join(CLIENT, ROBOTS_PATH), 'utf8')

  if (!robots.includes(`Sitemap: ${host}/sitemap.xml`)) {
    complain(ROBOTS_PATH, 'no reference to the sitemap')
  }
}

if (!missing.includes('/site.webmanifest')) {
  const manifest = z
    .record(z.string(), z.unknown())
    .parse(JSON.parse(readFileSync(join(CLIENT, 'site.webmanifest'), 'utf8')))

  for (const key of ['id', 'name', 'description', 'lang', 'scope', 'icons']) {
    if (manifest[key] === undefined) {
      complain('/site.webmanifest', `no ${key}`)
    }
  }

  for (const key of ['theme_color', 'background_color']) {
    if (manifest[key] !== INK.iron) {
      complain('/site.webmanifest', `${key} drifted away from INK.iron`)
    }
  }
}

if (!missing.includes(LOST_FILE)) {
  const lost = readFileSync(join(CLIENT, LOST_FILE), 'utf8')

  checkRendered(LOST_FILE, lost)

  if (namedOf(lost, 'robots') !== 'noindex') {
    complain(LOST_FILE, 'left open to the crawler')
  }
}

if (complaints.length > 0) {
  console.error(`The delivered HTML does not hold:\n${complaints.join('\n')}`)
  process.exit(1)
}

console.log(`${entries.length} pages delivered, all complete.`)
