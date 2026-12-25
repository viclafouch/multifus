import { describe, expect, it } from 'vitest'
import { LANGUAGES } from '@/constants/languages'
import { PAGE_NAMES } from '@/constants/wording'
import { SPEAKERS } from '@/lib/i18n'

describe('the three voices', () => {
  it('does not say the same thing in two languages', () => {
    const spoken = LANGUAGES.map((language) => {
      return SPEAKERS[language]._(PAGE_NAMES.wheel)
    })

    expect(new Set(spoken).size).toBe(LANGUAGES.length)
  })
})
