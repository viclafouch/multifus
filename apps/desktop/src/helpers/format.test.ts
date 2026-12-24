import { describe, expect, it } from 'vitest'
import { focusDuration, screenSaverDelay } from '@/helpers/format'
import { NARROW_NO_BREAK_SPACE, NO_BREAK_SPACE } from '@/test-doubles'

const ONE_HOUR = 3600

const HALF_AN_HOUR = 1800
const TWENTY_MINUTES = 1200
const NINETY_SECONDS = 90

const FOCUS_MICROS = {
  underOneMillisecond: 340,
  underTenMilliseconds: 4200,
  overTenMilliseconds: 12_400,
  twoSeconds: 2_000_000
} as const satisfies Record<string, number>

describe('screenSaverDelay', () => {
  it('says a round hour in hours', () => {
    const delay = screenSaverDelay(ONE_HOUR)

    expect(delay).toBe(`1${NO_BREAK_SPACE}heure`)
  })

  it('agrees the plural of the hours', () => {
    const delay = screenSaverDelay(2 * ONE_HOUR)

    expect(delay).toBe(`2${NO_BREAK_SPACE}heures`)
  })

  it('says in minutes what goes past the hour without falling right', () => {
    const delay = screenSaverDelay(ONE_HOUR + HALF_AN_HOUR)

    expect(delay).toBe('90 minutes')
  })

  it('says in minutes what is shorter than an hour', () => {
    const delay = screenSaverDelay(TWENTY_MINUTES)

    expect(delay).toBe('20 minutes')
  })

  it('rounds to the minute a delay that falls between two', () => {
    const delay = screenSaverDelay(NINETY_SECONDS)

    expect(delay).toBe('2 minutes')
  })
})

describe('focusDuration', () => {
  it('keeps one decimal for a focus shorter than a millisecond', () => {
    expect(focusDuration(FOCUS_MICROS.underOneMillisecond)).toBe(
      `0,3${NARROW_NO_BREAK_SPACE}ms`
    )
  })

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

  it('stays in milliseconds when the focus lasts a whole second', () => {
    expect(focusDuration(FOCUS_MICROS.twoSeconds)).toBe(
      `2${NARROW_NO_BREAK_SPACE}000${NARROW_NO_BREAK_SPACE}ms`
    )
  })
})
