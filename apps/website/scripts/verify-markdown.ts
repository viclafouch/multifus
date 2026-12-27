import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { JSDOM } from 'jsdom'
import { LANGUAGES } from '../src/constants/languages.ts'
import { everyPage, llmsPathOf, markdownPathOf } from '../src/helpers/page.ts'
import {
  CLIENT,
  type DeliveredPage,
  capturesOf,
  complain
} from './delivered-page.ts'

const LINK_ADDRESS = /\]\((https?:\/\/[^)]+)\)/gu

const RAW_TAG = /<\/?[a-z][^>]*>/u

const MARKDOWN_PATHS = new Map(
  everyPage().map(({ path, page, language }) => {
    return [path, markdownPathOf({ page, language })]
  })
)

type CheckLinksParams = Readonly<{
  pathname: string
  markdown: string
  origin: string
}>

const checkLinks = ({ pathname, markdown, origin }: CheckLinksParams) => {
  const inner = capturesOf(markdown, LINK_ADDRESS).filter((address) => {
    return new URL(address).origin === origin
  })

  for (const address of inner) {
    const led = new URL(address).pathname

    if (MARKDOWN_PATHS.has(led)) {
      complain(pathname, `leads to the HTML of ${address}, not its Markdown`)
    } else if (!existsSync(join(CLIENT, led))) {
      complain(pathname, `leads to ${address}, which is not delivered`)
    }
  }

  return new Set(inner)
}

const MARKDOWN_ESCAPE = /\\(?=[^\w\s])/gu

type CheckCapturesParams = Readonly<{
  pathname: string
  html: string
  markdown: string
}>

const checkCaptures = ({ pathname, html, markdown }: CheckCapturesParams) => {
  const { document } = new JSDOM(html).window
  const said = markdown.replaceAll(MARKDOWN_ESCAPE, '')

  for (const capture of document.querySelectorAll<HTMLImageElement>(
    'main img:not([alt=""], [aria-hidden="true"] *)'
  )) {
    if (!said.includes(capture.alt)) {
      complain(pathname, `does not say what a capture shows: ${capture.alt}`)
    }
  }
}

type CheckMarkdownParams = DeliveredPage & Readonly<{ origin: string }>

export const checkMarkdown = ({
  pathname,
  html,
  origin
}: CheckMarkdownParams) => {
  const markdownPath = MARKDOWN_PATHS.get(pathname)

  if (
    markdownPath === undefined ||
    !existsSync(join(CLIENT, markdownPath)) ||
    !html.includes(`type="text/markdown" href="${origin}${markdownPath}"`)
  ) {
    complain(pathname, 'no Markdown version, or no link that leads to it')

    return
  }

  const markdown = readFileSync(join(CLIENT, markdownPath), 'utf8')

  if (!markdown.includes(`\nurl: ${origin}${pathname}\n`)) {
    complain(markdownPath, 'does not name the page it comes from')
  }

  if (!/^# \S/mu.test(markdown)) {
    complain(markdownPath, 'no title')
  }

  if (RAW_TAG.test(markdown)) {
    complain(markdownPath, 'an HTML tag is left in the Markdown')
  }

  checkLinks({ pathname: markdownPath, markdown, origin })
  checkCaptures({ pathname: markdownPath, html, markdown })
}

export const checkLlms = (origin: string) => {
  for (const language of LANGUAGES) {
    const pathname = llmsPathOf(language)
    const markdown = readFileSync(join(CLIENT, pathname), 'utf8')

    const led = checkLinks({ pathname, markdown, origin })

    const forgotten = everyPage().filter((page) => {
      return (
        page.language === language &&
        !led.has(`${origin}${markdownPathOf(page)}`)
      )
    })

    for (const { path } of forgotten) {
      complain(pathname, `leads to no ${path}`)
    }
  }
}
