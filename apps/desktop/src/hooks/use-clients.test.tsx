import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { Clients } from '@/@types/snapshot'

const bridge = {
  clients: vi.fn(),
  watchClients: vi.fn(),
  onClients: vi.fn()
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { useClients } = await import('@/hooks/use-clients')

const OPEN = { open: 3, small: 2, readable: true } as const satisfies Clients

const stop = vi.fn()

const watching = (counted: Clients = OPEN) => {
  bridge.clients.mockResolvedValue(counted)
  bridge.watchClients.mockResolvedValue(null)
  bridge.onClients.mockImplementation(async () => {
    return stop
  })

  return renderHook(() => {
    return useClients()
  })
}

const stillWatching = () => {
  return bridge.watchClients.mock.calls.reduce((watchers, [asked]) => {
    return asked === true ? watchers + 1 : watchers - 1
  }, 0)
}

describe('the count of the clients', () => {
  it('unsubscribes on leaving, and stops making Rust read', async () => {
    const { result, unmount } = watching()

    await waitFor(() => {
      expect(result.current).toStrictEqual(OPEN)
    })

    unmount()

    await waitFor(() => {
      expect(bridge.watchClients).toHaveBeenCalledWith(false)
    })

    expect(stop).toHaveBeenCalledWith()
  })

  it('opens once per screen, and closes once per departure', async () => {
    const first = watching()

    await waitFor(() => {
      expect(bridge.watchClients).toHaveBeenCalledWith(true)
    })

    first.unmount()

    await waitFor(() => {
      expect(bridge.watchClients).toHaveBeenCalledWith(false)
    })

    expect(stillWatching()).toBe(0)

    const second = watching()

    await waitFor(() => {
      expect(stillWatching()).toBe(1)
    })

    second.unmount()
  })

  it('stops making Rust read even if the screen leaves before the answer', async () => {
    const { unmount } = watching()

    unmount()

    await waitFor(() => {
      expect(bridge.watchClients).toHaveBeenCalledWith(false)
    })

    expect(bridge.watchClients.mock.lastCall).toStrictEqual([false])
  })
})
