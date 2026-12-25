import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'

const rust = vi.hoisted(() => {
  return {
    open: null as (() => void) | null,
    unlisten: vi.fn<() => void>()
  }
})

vi.mock(import('@/lib/multifus'), () => {
  return {
    onNavigate: () => {
      return new Promise<() => void>((resolve) => {
        rust.open = () => {
          resolve(rust.unlisten)
        }
      })
    }
  }
})

const { useTrayNavigation } = await import('@/hooks/use-tray-navigation')

describe('useTrayNavigation', () => {
  beforeEach(() => {
    rust.open = null
  })

  it('stops listening even when the window leaves before the answer', async () => {
    const { unmount } = renderHook(() => {
      useTrayNavigation(() => {})
    })

    await waitFor(() => {
      expect(rust.open).not.toBeNull()
    })

    unmount()

    await act(async () => {
      rust.open?.()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(rust.unlisten).toHaveBeenCalledWith()
    })
  })
})
