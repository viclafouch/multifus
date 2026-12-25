import { describe, expect, it } from 'vitest'
import {
  ANKAMA_LIMIT,
  ANKAMA_RULES,
  ANKAMA_SOURCE_IDS,
  ANKAMA_SOURCES
} from '@/constants/ankama'
import { SPEAKERS } from '@/lib/i18n'

const PHRASES = [
  ...ANKAMA_SOURCE_IDS.flatMap((source) => {
    const { name, date, alt } = ANKAMA_SOURCES[source]

    return [name, date, alt]
  }),
  ...ANKAMA_RULES.flatMap((rule) => {
    return [rule.title, ...rule.lines, rule.verdict]
  }),
  ...ANKAMA_LIMIT.flatMap((point) => {
    return [point.lead, point.line]
  })
]

describe('the two sources of Ankama', () => {
  it('keeps exactly two of them', () => {
    expect(ANKAMA_SOURCE_IDS).toStrictEqual(['post', 'forum'])
  })
})

describe('what the page says', () => {
  it('does not say the same sentence twice', () => {
    const french = PHRASES.map((phrase) => {
      return SPEAKERS.fr._(phrase)
    })

    expect(new Set(french).size).toBe(french.length)
  })
})
