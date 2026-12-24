import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'

const bridge = vi.hoisted(() => {
  return { answered: vi.fn() }
})

vi.mock(import('@/lib/multifus'), () => {
  return {
    wheelWiped: (generation: number) => {
      bridge.answered(generation)

      return Promise.resolve(null)
    }
  }
})

const { useWheelWiped } = await import('@/hooks/use-wheel-wiped')

const FIRST_WHEEL = 4

const SECOND_WHEEL = 5

const show = (generation: number | null) => {
  return renderHook(
    ({ wiped }: { wiped: number | null }) => {
      useWheelWiped(wiped)
    },
    { initialProps: { wiped: generation } }
  )
}

describe('useWheelWiped', () => {
  it('says nothing to Rust while the wheel is on the screen', async () => {
    show(null)

    await waitFor(() => {
      expect(bridge.answered).not.toHaveBeenCalled()
    })
  })

  it('tells Rust the window is empty, wheel after wheel', async () => {
    const { rerender } = show(null)

    rerender({ wiped: FIRST_WHEEL })

    await waitFor(() => {
      expect(bridge.answered).toHaveBeenCalledWith(FIRST_WHEEL)
    })

    rerender({ wiped: SECOND_WHEEL })

    await waitFor(() => {
      expect(bridge.answered).toHaveBeenCalledWith(SECOND_WHEEL)
    })
  })

  it('keeps quiet if the window leaves before the frame', async () => {
    const { rerender, unmount } = show(null)

    rerender({ wiped: FIRST_WHEEL })
    unmount()

    await waitFor(() => {
      expect(bridge.answered).not.toHaveBeenCalled()
    })
  })
})
