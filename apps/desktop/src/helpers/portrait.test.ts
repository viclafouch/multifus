import { describe, expect, it } from 'vitest'
import { CLASSES } from '@/constants/classes'
import { portraitFor } from '@/helpers/portrait'

const EVERY_PORTRAIT_COUNT = 24

describe('portraitFor', () => {
  it('carries a portrait for the twelve classes in both sexes', () => {
    const portraits = CLASSES.flatMap((characterClass) => {
      return [
        portraitFor({ class: characterClass, gender: 'male' }),
        portraitFor({ class: characterClass, gender: 'female' })
      ]
    })

    expect(portraits.filter(Boolean)).toHaveLength(EVERY_PORTRAIT_COUNT)
    expect(new Set(portraits).size).toBe(EVERY_PORTRAIT_COUNT)
  })
})
