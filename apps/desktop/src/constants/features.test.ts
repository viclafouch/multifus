import { describe, expect, it } from 'vitest'
import type { ScreenName } from '@/@types/snapshot'
import { FEATURES } from '@/constants/features'
import { MAPS } from '@/constants/world'

const OUTSIDE_THE_ROLL = [
  'settings',
  'about'
] as const satisfies readonly ScreenName[]

const NAMED = new Set<ScreenName | null>(
  FEATURES.map((feature) => {
    return feature.screen
  })
)

const matchIsExpected = (name: ScreenName) => {
  return !OUTSIDE_THE_ROLL.some((skipped) => {
    return skipped === name
  })
}

const missingFromRoll = () => {
  const missing = []

  for (const name of MAPS) {
    if (matchIsExpected(name) && !NAMED.has(name)) {
      missing.push(name)
    }
  }

  return missing
}

describe('the features of the credits', () => {
  it('name every map of the world, the settings aside', () => {
    expect(missingFromRoll()).toStrictEqual([])
  })
})
