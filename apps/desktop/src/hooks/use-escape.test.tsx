import { describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEscape } from '@/hooks/use-escape'

const strike = async (key: string) => {
  const user = userEvent.setup()

  await user.keyboard(key)
}

describe('the Escape key', () => {
  it('answers while it is listened to', async () => {
    const close = vi.fn<() => void>()

    renderHook(() => {
      useEscape(true, close)
    })

    await strike('{Escape}')

    expect(close).toHaveBeenCalledExactlyOnceWith()
  })

  it('does not answer to the other keys', async () => {
    const close = vi.fn<() => void>()

    renderHook(() => {
      useEscape(true, close)
    })

    await strike('{Enter}')
    await strike('a')

    expect(close).not.toHaveBeenCalled()
  })

  it('keeps quiet when nobody listens', async () => {
    const close = vi.fn<() => void>()

    renderHook(() => {
      useEscape(false, close)
    })

    await strike('{Escape}')

    expect(close).not.toHaveBeenCalled()
  })

  it('calls the last function it got, without wiring itself again', async () => {
    const first = vi.fn<() => void>()
    const second = vi.fn<() => void>()
    const { rerender } = renderHook(
      ({ close }: { close: () => void }) => {
        useEscape(true, close)
      },
      { initialProps: { close: first } }
    )

    rerender({ close: second })
    await strike('{Escape}')

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledExactlyOnceWith()
  })

  it('lets go of the key on leaving', async () => {
    const close = vi.fn<() => void>()
    const { unmount } = renderHook(() => {
      useEscape(true, close)
    })

    unmount()
    await strike('{Escape}')

    expect(close).not.toHaveBeenCalled()
  })
})
