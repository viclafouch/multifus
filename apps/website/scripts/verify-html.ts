import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { z } from 'zod'
import { INK } from '../src/constants/ink.ts'
import { LANGUAGES } from '../src/constants/languages.ts'
import { FOLD_ANCHOR, LOST_FILE, ROBOTS_PATH } from '../src/constants/site.ts'
import { everyPage } from '../src/helpers/page.ts'

const CLIENT = join(import.meta.dirname, '..', 'dist', 'client')

const SITEMAP = readFileSync(join(CLIENT, 'sitemap.xml'), 'utf8')

const SUSPENSE_ERROR = '<!--$!-->'

const TITLE_CEILING = 65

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

const capturesOf = (text: string, pattern: RegExp) => {
  return [...text.matchAll(pattern)].flatMap(([, captured]) => {
    return captured === undefined ? [] : [captured]
  })
}

const LINK_ADDRESS = /<a\b[^>]*href="([^"]*)"/gu

const takesOf = (body: string) => {
  return capturesOf(body, LINK_ADDRESS).filter((href) => {
    return href.includes('/releases')
  })
}

const complaints: string[] = []

const complain = (pathname: string, what: string) => {
  complaints.push(`${pathname} : ${what}`)
}

const entries = capturesOf(SITEMAP, /<url>(.+?)<\/url>/gsu).map((entry) => {
  const [address] = capturesOf(entry, /<loc>([^<]+)<\/loc>/gu)

  if (address === undefined) {
    throw new Error(`a sitemap entry without its address: ${entry}`)
  }

  return { entry, url: new URL(address) }
})

const host = entries.at(0)?.url.origin

const fileOf = (pathname: string) => {
  return pathname === '/'
    ? join(CLIENT, 'index.html')
    : join(CLIENT, pathname, 'index.html')
}

const SCHEMA = /<script type="application\/ld\+json">(?<graph>.+?)<\/script>/su

const GRAPH = z.object({
  '@context': z.unknown(),
  '@graph': z.array(z.record(z.string(), z.unknown())).default([])
})

type SchemaNode = z.infer<typeof GRAPH>['@graph'][number]

const QUESTIONS = z
  .array(
    z.object({
      name: z.string().optional(),
      acceptedAnswer: z.object({ text: z.string().optional() }).optional()
    })
  )
  .default([])

const ASK = /\sdata-ask\b/gu

const VIDEO_WANTED = [
  'name',
  'description',
  'thumbnailUrl',
  'uploadDate',
  'duration'
] as const satisfies readonly string[]

const FILE_WANTED = [
  'contentUrl',
  'encodingFormat',
  'width',
  'height'
] as const satisfies readonly string[]

const PLAYER_WANTED = ['embedUrl'] as const satisfies readonly string[]

const videoWantedOf = (video: SchemaNode) => {
  const served = video.embedUrl === undefined ? FILE_WANTED : PLAYER_WANTED

  return [...VIDEO_WANTED, ...served]
}

const OG_IMAGE =
  /<meta[^>]*property="og:image"[^>]*content="(?<address>[^"]+)"/u

const TITLE = /<title>(?<title>[^<]*)<\/title>/u

type MetasOfParams = Readonly<{
  html: string
  key: 'name' | 'property'
  value: string
}>

const metasOf = ({ html, key, value }: MetasOfParams) => {
  return capturesOf(
    html,
    new RegExp(`<meta[^>]*${key}="${value}"[^>]*content="([^"]*)"`, 'gu')
  )
}

const namedOf = (html: string, name: string) => {
  return metasOf({ html, key: 'name', value: name }).at(0) ?? null
}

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

type DeliveredPage = Readonly<{
  pathname: string
  html: string
  body: string
}>

type CheckNodesParams = Readonly<{
  pathname: string
  nodes: readonly SchemaNode[]
}>

const nodeOf = (nodes: readonly SchemaNode[], type: string) => {
  return nodes.find((node) => {
    return node['@type'] === type
  })
}

const checkSheet = ({ pathname, nodes }: CheckNodesParams) => {
  const sheet = nodeOf(nodes, 'WebPage') ?? nodeOf(nodes, 'FAQPage')

  if (sheet === undefined) {
    complain(pathname, 'no page record')
  } else if (sheet.dateModified === undefined) {
    complain(pathname, 'no day of last change on the page record')
  }
}

type CheckQuestionsParams = CheckNodesParams & Readonly<{ shown: number }>

const checkQuestions = ({ pathname, nodes, shown }: CheckQuestionsParams) => {
  const written = QUESTIONS.parse(nodeOf(nodes, 'FAQPage')?.mainEntity)

  if (written.length !== shown) {
    complain(
      pathname,
      `${written.length} questions written down for ${shown} shown`
    )
  }

  for (const { name, acceptedAnswer } of written) {
    if (!name || !acceptedAnswer?.text) {
      complain(pathname, 'a question written down without its answer')
    }
  }
}

const checkVideo = ({ pathname, nodes }: CheckNodesParams) => {
  const video = nodeOf(nodes, 'VideoObject')

  if (video === undefined) {
    return
  }

  for (const wanted of videoWantedOf(video)) {
    if (video[wanted] === undefined) {
      complain(pathname, `a video written down without its ${wanted}`)
    }
  }
}

const checkSchema = ({ pathname, html, body }: DeliveredPage) => {
  const written = SCHEMA.exec(html)?.groups?.graph

  if (written === undefined) {
    complain(pathname, 'no schema.org markup')

    return
  }

  const graph = GRAPH.parse(JSON.parse(written))
  const nodes = graph['@graph']

  if (graph['@context'] !== 'https://schema.org') {
    complain(pathname, 'a graph laid outside of schema.org')
  }

  for (const wanted of ['WebSite', 'Person']) {
    if (nodeOf(nodes, wanted) === undefined) {
      complain(pathname, `no ${wanted} record`)
    }
  }

  checkSheet({ pathname, nodes })
  checkQuestions({ pathname, nodes, shown: [...body.matchAll(ASK)].length })
  checkVideo({ pathname, nodes })
}

const checkTitle = ({ pathname, html }: DeliveredPage) => {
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

const checkMetas = ({ pathname, html }: DeliveredPage) => {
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

const checkLocales = ({ pathname, html }: DeliveredPage) => {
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

const checkHead = ({ pathname, html }: DeliveredPage) => {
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
