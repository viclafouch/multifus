import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { JSDOM } from 'jsdom'
import { htmlToMarkdown } from 'mdream'
import type { Language } from '../src/@types/language.ts'
import { everyPage, llmsPathOf, markdownPathOf } from '../src/helpers/page.ts'
import { CLIENT, fileOf } from './delivered-page.ts'

const INDEX_NOTICES = {
  fr: 'Toutes les pages du site, en Markdown :',
  en: 'Every page of the site, in Markdown:',
  es: 'Todas las páginas del sitio, en Markdown:'
} as const satisfies Record<Language, string>

const DECOR = [
  '[aria-hidden="true"]',
  'a[target="_blank"] .sr-only',
  'button',
  'img[alt=""]',
  'video'
].join(', ')

const CANONICAL = /<link rel="canonical" href="(?<address>[^"]+)"/u

const MARKDOWN_PATHS = new Map(
  everyPage().map(({ path, page, language }) => {
    return [path, markdownPathOf({ page, language })]
  })
)

const sayTheMarks = (main: Element) => {
  for (const mark of main.querySelectorAll('svg[aria-label]')) {
    const cell = mark.closest('td')
    const label = mark.getAttribute('aria-label') ?? ''
    const note = cell?.textContent.trim() ?? ''

    cell?.replaceChildren(note === '' ? label : `${label}: ${note}`)
  }
}

const unfoldTheQuestions = (main: Element) => {
  for (const fold of main.querySelectorAll('details')) {
    const ask = main.ownerDocument.createElement('h3')
    ask.textContent = fold.querySelector('summary')?.textContent ?? ''
    fold.querySelector('summary')?.replaceWith(ask)
    fold.replaceWith(...fold.childNodes)
  }
}

const freeTheHeadings = (main: Element) => {
  for (const item of main.querySelectorAll('li:has(h2, h3)')) {
    item.replaceWith(...item.childNodes)
  }
}

const leadToMarkdown = (main: Element, origin: string) => {
  for (const link of main.querySelectorAll('a')) {
    const { pathname, origin: led } = new URL(link.href)
    const markdownPath = MARKDOWN_PATHS.get(pathname)

    if (link.getAttribute('href')?.startsWith('#')) {
      link.replaceWith(...link.childNodes)
    } else if (led === origin && markdownPath !== undefined) {
      link.href = `${origin}${markdownPath}`
    }
  }
}

const partTheNeighbours = (main: Element) => {
  for (const element of main.querySelectorAll('* + *')) {
    if (element.previousSibling?.nodeType === element.ELEMENT_NODE) {
      element.before(' ')
    }
  }

  for (const line of main.querySelectorAll('br')) {
    line.remove()
  }
}

type MarkdownOfParams = Readonly<{
  path: string
  language: Language
}>

const markdownOf = ({ path, language }: MarkdownOfParams) => {
  const html = readFileSync(fileOf(path), 'utf8')
  const address = CANONICAL.exec(html)?.groups?.address

  if (address === undefined) {
    throw new Error(`${path}: no canonical address`)
  }

  const { document } = new JSDOM(html, { url: address }).window
  const main = document.querySelector('main')

  if (main === null) {
    throw new Error(`${path}: no main content`)
  }

  const { origin } = new URL(address)
  const description =
    document
      .querySelector('meta[name="description"]')
      ?.getAttribute('content') ?? ''

  sayTheMarks(main)

  for (const element of main.querySelectorAll(DECOR)) {
    element.remove()
  }

  unfoldTheQuestions(main)
  freeTheHeadings(main)
  leadToMarkdown(main, origin)
  partTheNeighbours(main)

  return `${[
    '---',
    `title: ${JSON.stringify(document.title)}`,
    `description: ${JSON.stringify(description)}`,
    `url: ${address}`,
    '---',
    '',
    `> ${INDEX_NOTICES[language]} ${origin}${llmsPathOf(language)}`,
    '',
    htmlToMarkdown(main.innerHTML, { origin }).trim()
  ].join('\n')}\n`
}

for (const { path, page, language } of everyPage()) {
  writeFileSync(
    join(CLIENT, markdownPathOf({ page, language })),
    markdownOf({ path, language })
  )
}
