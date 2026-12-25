import { describe, expect, it } from 'vitest'
import { formatDate } from '@/helpers/day'

describe('a written day', () => {
  it('reads in French', () => {
    expect(formatDate({ day: '2026-08-31', locale: 'fr' })).toBe('31 août 2026')
  })

  it('reads in English', () => {
    expect(formatDate({ day: '2026-08-31', locale: 'en' })).toBe(
      'August 31, 2026'
    )
  })
})
