import { describe, expect, it } from 'vitest'
import { LANGUAGES } from '@/constants/languages'
import { MENU_FEATURES, PAGES, PAGE_IDS } from '@/constants/pages'
import { MENU_HINTS } from '@/constants/wording'
import { alphabetical } from '@/test/order'

const SLUG_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u

const HINT_LENGTH = 38

const WITHOUT_HOME = PAGE_IDS.filter((page) => {
  return page !== 'home'
})

describe('the table of the pages', () => {
  it('lists exactly what the table carries', () => {
    expect(Object.keys(PAGES).toSorted(alphabetical)).toStrictEqual(
      [...PAGE_IDS].toSorted(alphabetical)
    )
  })

  it.each(WITHOUT_HOME)(
    'writes the address of %s without a capital nor an accent',
    (page) => {
      for (const language of LANGUAGES) {
        expect(PAGES[page].slugs[language]).toMatch(SLUG_SHAPE)
      }
    }
  )

  it.each(MENU_FEATURES)(
    'holds the menu sentence of %s on one line',
    (page) => {
      expect(MENU_HINTS[page].message).toBeDefined()
      expect(MENU_HINTS[page].message?.length).toBeLessThanOrEqual(HINT_LENGTH)
    }
  )

  it.each(PAGE_IDS)('does not make %s a neighbour of itself', (page) => {
    expect(PAGES[page].kin).not.toContain(page)
  })

  it.each(PAGE_IDS)('does not name the same neighbour of %s twice', (page) => {
    const { kin } = PAGES[page]

    expect(new Set(kin).size).toBe(kin.length)
  })

  it.each(MENU_FEATURES)('gives its own loop to %s', (page) => {
    expect(PAGES[page].loop).toBe(page)
  })
})
