import type { MessageDescriptor } from '@lingui/core'
import type { Language } from '@/@types/language'
import type { PageId } from '@/@types/page'
import { LANGUAGE_NAMES, LANGUAGES } from '@/constants/languages'
import { LLMS_GUIDE, LLMS_LANGUAGES_TITLE } from '@/constants/llms'
import { MENU_FEATURES, PROJECT_PAGES, SOFTWARE_PAGES } from '@/constants/pages'
import {
  FEATURES_TITLE,
  PAGE_DESCRIPTIONS,
  PAGE_NAMES,
  PROJECT_TITLE,
  SOFTWARE_TITLE
} from '@/constants/wording'
import { HOST } from '@/env'
import { llmsPathOf, markdownPathOf } from '@/helpers/page'
import { SPEAKERS } from '@/lib/i18n'

const SECTIONS = [
  [FEATURES_TITLE, MENU_FEATURES],
  [SOFTWARE_TITLE, ['home', ...SOFTWARE_PAGES]],
  [PROJECT_TITLE, PROJECT_PAGES]
] as const satisfies readonly (readonly [
  MessageDescriptor,
  readonly PageId[]
])[]

const llmsOf = (language: Language) => {
  const speaker = SPEAKERS[language]

  const sections = SECTIONS.map(([title, pages]) => {
    const links = pages.map((page) => {
      const address = `${HOST}${markdownPathOf({ page, language })}`

      return `- [${speaker._(PAGE_NAMES[page])}](${address}): ${speaker._(PAGE_DESCRIPTIONS[page])}`
    })

    return `## ${speaker._(title)}\n\n${links.join('\n')}`
  })

  const others = LANGUAGES.filter((spoken) => {
    return spoken !== language
  }).map((spoken) => {
    return `- [${LANGUAGE_NAMES[spoken]}](${HOST}${llmsPathOf(spoken)})`
  })

  return [
    '# Multifus',
    `> ${speaker._(PAGE_DESCRIPTIONS.home)}`,
    speaker._(LLMS_GUIDE),
    ...sections,
    `## ${speaker._(LLMS_LANGUAGES_TITLE)}\n\n${others.join('\n')}`
  ].join('\n\n')
}

export const respondWithLlms = (language: Language) => {
  return new Response(`${llmsOf(language)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
}
