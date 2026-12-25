import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ShortcutBinding } from '@/@types/shortcuts'
import { useShortcutUndo } from '@/hooks/use-shortcut-undo'
import { ignore } from '@/lib/utils'

const NEXT = {
  action: 'next',
  accelerator: 'Control+Shift+Right',
  status: { kind: 'registered' },
  isDefault: true
} as const satisfies ShortcutBinding

const PREVIOUS = {
  ...NEXT,
  action: 'previous',
  accelerator: 'Control+Shift+Left'
} as const satisfies ShortcutBinding

const rebound = (
  shortcut: ShortcutBinding,
  accelerator: string | null
): ShortcutBinding => {
  return { ...shortcut, accelerator, isDefault: false }
}

describe('useShortcutUndo', () => {
  it('offers to take back the combination from before', () => {
    const { result } = renderHook(() => {
      return useShortcutUndo(ignore)
    })

    act(() => {
      result.current.remember([NEXT])
    })

    const undo = result.current.undoFor(rebound(NEXT, 'Alt+KeyN'))

    expect(undo?.accelerator).toBe('Control+Shift+Right')
  })

  it('sets the combination from before back and removes the offer', () => {
    const apply = vi.fn<(accelerator: string | null) => void>()
    const { result } = renderHook(() => {
      return useShortcutUndo(apply)
    })

    act(() => {
      result.current.remember([NEXT])
    })
    act(() => {
      result.current.undoFor(rebound(NEXT, 'Alt+KeyN'))?.handleUndo()
    })

    expect(apply).toHaveBeenCalledWith('next', 'Control+Shift+Right')
    expect(result.current.undoFor(rebound(NEXT, 'Alt+KeyN'))).toBeNull()
  })

  it('offers nothing when the combination came back on its own', () => {
    const { result } = renderHook(() => {
      return useShortcutUndo(ignore)
    })

    act(() => {
      result.current.remember([NEXT])
    })

    expect(result.current.undoFor(NEXT)).toBeNull()
  })

  it('holds one memory per action', () => {
    const { result } = renderHook(() => {
      return useShortcutUndo(ignore)
    })

    act(() => {
      result.current.remember([NEXT])
    })

    expect(result.current.undoFor(rebound(PREVIOUS, 'Alt+KeyP'))).toBeNull()
    expect(result.current.undoFor(rebound(NEXT, 'Alt+KeyN'))).not.toBeNull()
  })

  it('goes back only one notch after two changes in a row', () => {
    const { result } = renderHook(() => {
      return useShortcutUndo(ignore)
    })

    act(() => {
      result.current.remember([NEXT])
    })
    act(() => {
      result.current.remember([rebound(NEXT, 'Alt+KeyN')])
    })

    expect(result.current.undoFor(rebound(NEXT, 'Alt+KeyZ'))?.accelerator).toBe(
      'Alt+KeyN'
    )
  })
})
