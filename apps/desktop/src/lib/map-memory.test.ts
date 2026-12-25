import { describe, expect, it, vi } from 'vitest'
import { forgetMap, lastSeenMap, rememberMap } from '@/lib/map-memory'

const refuseMemory = () => {
  return vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
    throw new Error('storage refused')
  })
}

describe('the memory of the map', () => {
  it('goes back to the clearing when the memory names an unknown map', () => {
    vi.spyOn(window.sessionStorage, 'getItem').mockReturnValue('donjon')

    expect(lastSeenMap()).toBe('clearing')
  })

  it('opens on the clearing when the system refuses the memory', () => {
    refuseMemory()

    expect(lastSeenMap()).toBe('clearing')
  })

  it('does not break when the system refuses to keep or to forget', () => {
    const refused = refuseMemory()

    expect(() => {
      rememberMap('walk')
    }).not.toThrow()
    expect(() => {
      forgetMap()
    }).not.toThrow()

    refused.mockRestore()

    expect(lastSeenMap()).toBe('clearing')
  })
})
