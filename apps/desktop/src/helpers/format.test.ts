import { describe, expect, it } from 'vitest'
import { focusDuration, screenSaverDelay } from '@/helpers/format'
import { NARROW_NO_BREAK_SPACE, NO_BREAK_SPACE } from '@/test/doubles'

const ONE_HOUR = 3600

const HALF_AN_HOUR = 1800
const NINETY_SECONDS = 90

const FOCUS_MICROS = {
  underTenMilliseconds: 4200,
  overTenMilliseconds: 12_400
} as const satisfies Record<string, number>

describe('screenSaverDelay', () => {
  it('says a round hour in hours', () => {
    const delay = screenSaverDelay(ONE_HOUR)

    expect(delay).toBe(`1${NO_BREAK_SPACE}heure`)
  })

  it('says in minutes what goes past the hour without falling right', () => {
    const delay = screenSaverDelay(ONE_HOUR + HALF_AN_HOUR)

    expect(delay).toBe('90 minutes')
  })

  it('rounds to the minute a delay that falls between two', () => {
    const delay = screenSaverDelay(NINETY_SECONDS)

    expect(delay).toBe('2 minutes')
  })
})

describe('focusDuration', () => {
  it('keeps that decimal while the focus stays under ten milliseconds', () => {
    expect(focusDuration(FOCUS_MICROS.underTenMilliseconds)).toBe(
      `4,2${NARROW_NO_BREAK_SPACE}ms`
    )
  })

  it('rounds to the millisecond beyond, where the decimal says nothing more', () => {
    expect(focusDuration(FOCUS_MICROS.overTenMilliseconds)).toBe(
      `12${NARROW_NO_BREAK_SPACE}ms`
    )
  })
})
