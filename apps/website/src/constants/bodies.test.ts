import { describe, expect, it } from 'vitest'
import type { Body } from '@/@types/body'
import { PAGE_BODIES } from '@/constants/bodies'
import { LANGUAGES } from '@/constants/languages'
import { PAGES, PAGE_IDS } from '@/constants/pages'
import { SPEAKERS } from '@/lib/i18n'

const TITLE_CEILING = 48

const WITH_BODY = PAGE_IDS.flatMap((page) => {
  const body = PAGE_BODIES[page]

  return body === null ? [] : [{ page, body }]
})

const BODIED = PAGE_IDS.filter((page) => {
  const { kind } = PAGES[page]

  return kind === 'feature' || kind === 'mac'
})

const phrasesOf = (body: Body) => {
  return [
    body.lead,
    ...body.boons.flatMap((boon) => {
      return [boon.title, boon.line]
    })
  ]
}

const frenchOf = (body: Body) => {
  return phrasesOf(body).map((phrase) => {
    return SPEAKERS.fr._(phrase)
  })
}

describe('the body of the pages', () => {
  it('lays a body only on a feature and on the Mac page', () => {
    for (const page of PAGE_IDS) {
      expect(PAGE_BODIES[page] === null).toBe(!BODIED.includes(page))
    }
  })

  it.each(WITH_BODY)('keeps the boon titles short on $page', ({ body }) => {
    for (const language of LANGUAGES) {
      for (const boon of body.boons) {
        expect(SPEAKERS[language]._(boon.title).length).toBeLessThanOrEqual(
          TITLE_CEILING
        )
      }
    }
  })

  it('does not say the same sentence twice', () => {
    const french = WITH_BODY.flatMap(({ body }) => {
      return frenchOf(body)
    })

    expect(new Set(french).size).toBe(french.length)
  })
})
