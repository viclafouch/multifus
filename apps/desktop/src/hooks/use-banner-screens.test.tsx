import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { Display } from '@/@types/display'
import { heldAnswer } from '@/test/answer'
import { displayOf } from '@/test/doubles'

const rust = { answer: heldAnswer<Display[]>() }

const bridge = {
  bannerScreens: vi.fn(() => {
    return rust.answer.promise
  })
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { useBannerScreens } = await import('@/hooks/use-banner-screens')

const LAPTOP = displayOf()

const listen = () => {
  return renderHook(() => {
    return useBannerScreens()
  })
}

const settle = async () => {
  await act(async () => {
    await Promise.resolve()
  })
}

describe('useBannerScreens', () => {
  beforeEach(() => {
    rust.answer = heldAnswer<Display[]>()
  })

  it('has no screen to offer before the answer of the system', () => {
    const { result } = listen()

    expect(result.current).toStrictEqual([])
  })

  it('takes the screens the system gives it', async () => {
    const { result } = listen()

    rust.answer.resolve([LAPTOP])

    await waitFor(() => {
      expect(result.current).toStrictEqual([LAPTOP])
    })
  })

  it('stays without a screen when the system refuses to answer', async () => {
    const { result } = listen()

    rust.answer.reject(new Error('no screen'))
    await settle()

    expect(result.current).toStrictEqual([])
  })

  it('asks for the screens only once', async () => {
    const { rerender } = listen()

    rust.answer.resolve([LAPTOP])
    await settle()
    rerender()
    await settle()

    expect(bridge.bannerScreens).toHaveBeenCalledTimes(1)
  })
})
