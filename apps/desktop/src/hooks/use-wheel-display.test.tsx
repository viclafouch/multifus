import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { Display } from '@/@types/display'
import { heldAnswer } from '@/test/answer'
import { displayOf } from '@/test/doubles'

const rust = { answer: heldAnswer<Display | null>() }

const bridge = {
  wheelDisplay: vi.fn(() => {
    return rust.answer.promise
  })
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { useWheelDisplay } = await import('@/hooks/use-wheel-display')

const LAPTOP = displayOf()

const listen = () => {
  return renderHook(() => {
    return useWheelDisplay()
  })
}

const settle = async () => {
  await act(async () => {
    await Promise.resolve()
  })
}

describe('useWheelDisplay', () => {
  beforeEach(() => {
    rust.answer = heldAnswer<Display | null>()
  })

  it('has no screen to scale before the answer of the system', () => {
    const { result } = listen()

    expect(result.current).toBeNull()
  })

  it('takes the screen that carries the Multifus window', async () => {
    const { result } = listen()

    rust.answer.resolve(LAPTOP)

    await waitFor(() => {
      expect(result.current).toStrictEqual(LAPTOP)
    })
  })

  it('stays without a screen when the system refuses to answer', async () => {
    const { result } = listen()

    rust.answer.reject(new Error('no screen'))
    await settle()

    expect(result.current).toBeNull()
  })
})
