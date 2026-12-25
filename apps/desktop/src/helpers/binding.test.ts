import { describe, expect, it } from 'vitest'
import { matchIsSameBinding } from '@/helpers/binding'

describe('matchIsSameBinding', () => {
  it('separates two different characters', () => {
    const isSame = matchIsSameBinding(
      { kind: 'character', nickname: 'Ilyzaelle' },
      { kind: 'character', nickname: 'Goultard' }
    )

    expect(isSame).toBe(false)
  })
})
