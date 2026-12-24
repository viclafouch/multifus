import { describe, expect, it } from 'vitest'
import { gaugeValue } from '@/helpers/gauge'

const CURRENT = 280

const MOVED = 420

describe('gaugeValue', () => {
  it('takes the number as it is', () => {
    expect(gaugeValue(MOVED, CURRENT)).toBe(MOVED)
  })

  it('takes the first cursor when the gauge gives a list of them', () => {
    expect(gaugeValue([MOVED], CURRENT)).toBe(MOVED)
  })

  it('keeps the current value when the list comes empty', () => {
    expect(gaugeValue([], CURRENT)).toBe(CURRENT)
  })
})
