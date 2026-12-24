import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DRAG_THRESHOLD } from '@/constants/drag'
import { useWindowDrag } from '@/hooks/use-window-drag'
import { dragTo, pressAt, releaseAt } from '@/test/doubles'

const POINTER = 1

type RuneTableProps = {
  readonly onMove: (byX: number, byY: number) => void
  readonly onSettle: () => void
}

const RuneTable = ({ onMove, onSettle }: RuneTableProps) => {
  const drag = useWindowDrag({ onMove, onSettle })

  return (
    <fieldset {...drag} aria-label="Tableau des runes">
      <button
        type="button"
        onPointerDown={(event) => {
          event.stopPropagation()
        }}
      >
        La croix
      </button>
    </fieldset>
  )
}

const table = () => {
  return screen.getByRole('group', { name: 'Tableau des runes' })
}

const START = { x: 100, y: 100 }

const rightOfStart = (byX: number) => {
  return { x: START.x + byX, y: START.y }
}

const press = () => {
  return pressAt(table(), START)
}

const drag = (byX: number) => {
  return dragTo(table(), rightOfStart(byX))
}

const release = (byX: number) => {
  return releaseAt(table(), rightOfStart(byX))
}

const UNDER_THE_THRESHOLD = DRAG_THRESHOLD - 1

const NEAR = 30

const FAR = 60

const matchIsLetThrough = async (keys: string) => {
  const user = userEvent.setup()
  const heard: PointerEvent[] = []

  const hear = (event: PointerEvent) => {
    heard.push(event)
  }

  window.addEventListener('pointerdown', hear)
  await user.pointer({ keys, target: table(), coords: START })
  window.removeEventListener('pointerdown', hear)

  const [event] = heard

  return heard.length === 1 && event?.defaultPrevented === false
}

const show = () => {
  const onMove = vi.fn<(byX: number, byY: number) => void>()
  const onSettle = vi.fn<() => void>()
  const { unmount } = render(<RuneTable onMove={onMove} onSettle={onSettle} />)

  return { onMove, onSettle, unmount }
}

describe('the drag of a laid window', () => {
  it('moves by what the mouse travelled', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove } = show()

    const travelled = { x: 20, y: 40 }

    await user.pointer([
      press(),
      dragTo(table(), {
        x: START.x + travelled.x,
        y: START.y + travelled.y
      })
    ])

    await waitFor(() => {
      expect(onMove).toHaveBeenCalledWith(travelled.x, travelled.y)
    })
  })

  it('catches up the first four points, so as not to lag behind the mouse', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove } = show()

    await user.pointer([press(), drag(NEAR)])

    await waitFor(() => {
      expect(onMove).toHaveBeenCalledExactlyOnceWith(NEAR, 0)
    })
  })

  it('counts only the gap to the starting point, never the path travelled', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove, onSettle } = show()

    await user.pointer([
      press(),
      drag(UNDER_THE_THRESHOLD),
      drag(0),
      drag(UNDER_THE_THRESHOLD),
      drag(0),
      release(0)
    ])

    expect(onMove).not.toHaveBeenCalled()
    expect(onSettle).not.toHaveBeenCalled()
  })

  it('stops letting go of the mouse once the threshold is passed, even back at the start', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove, onSettle } = show()

    await user.pointer([press(), drag(FAR), drag(0), release(0)])

    await waitFor(() => {
      expect(onSettle).toHaveBeenCalledExactlyOnceWith()
    })

    const travelled = onMove.mock.calls.reduce((total, [byX]) => {
      return total + byX
    }, 0)

    expect(travelled).toBe(0)
  })

  it('lets go of the table of a page that leaves in the middle of the move', async () => {
    const user = userEvent.setup({ delay: null })
    const { onSettle, unmount } = show()

    await user.pointer([press(), drag(FAR)])
    unmount()

    expect(onSettle).toHaveBeenCalledExactlyOnceWith()
  })

  it('records nothing of a page that leaves without anything having moved', async () => {
    const user = userEvent.setup({ delay: null })
    const { onSettle, unmount } = show()

    await user.pointer(press())
    unmount()

    expect(onSettle).not.toHaveBeenCalled()
  })

  it('moves nothing under the threshold, and does not record it', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove, onSettle } = show()

    await user.pointer([
      press(),
      drag(UNDER_THE_THRESHOLD),
      release(UNDER_THE_THRESHOLD)
    ])

    expect(onMove).not.toHaveBeenCalled()
    expect(onSettle).not.toHaveBeenCalled()
  })

  it('records the place once the mouse is released', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove, onSettle } = show()

    await user.pointer([press(), drag(FAR), release(FAR)])

    await waitFor(() => {
      expect(onMove).toHaveBeenCalledExactlyOnceWith(FAR, 0)
    })

    expect(onSettle).toHaveBeenCalledExactlyOnceWith()
  })

  it('calls Rust only once per frame, whatever happens to the mouse', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove } = show()

    await user.pointer([press(), drag(DRAG_THRESHOLD), drag(NEAR), drag(FAR)])

    await waitFor(() => {
      expect(onMove).toHaveBeenCalledExactlyOnceWith(FAR, 0)
    })
  })

  it('takes the pointer, and gives it back once released', async () => {
    const user = userEvent.setup({ delay: null })
    show()

    await user.pointer(press())

    expect(table().hasPointerCapture(POINTER)).toBe(true)

    await user.pointer([drag(FAR), release(FAR)])

    expect(table().hasPointerCapture(POINTER)).toBe(false)
  })

  it('leaves the click to whatever stops the propagation', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove } = show()

    await user.pointer([pressAt(screen.getByRole('button'), START), drag(FAR)])

    expect(onMove).not.toHaveBeenCalled()
    expect(table().hasPointerCapture(POINTER)).toBe(false)
  })

  it('answers only to the left button', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove } = show()

    await user.pointer([{ ...press(), keys: '[MouseRight>]' }, drag(FAR)])

    expect(onMove).not.toHaveBeenCalled()
  })

  it('cuts from the browser what it would do with the click, the text selection included', async () => {
    show()

    expect(await matchIsLetThrough('[MouseLeft>]')).toBe(false)
  })

  it('lets the browser do what it wants with the click, outside the left button', async () => {
    show()

    expect(await matchIsLetThrough('[MouseRight>]')).toBe(true)
  })

  it('forgets the drag when the system takes the pointer back', async () => {
    const user = userEvent.setup({ delay: null })
    const { onMove, onSettle } = show()

    await user.pointer([press(), drag(FAR)])
    fireEvent.pointerCancel(table(), { pointerId: POINTER })
    await user.pointer(drag(FAR * 2))

    await waitFor(() => {
      expect(onSettle).toHaveBeenCalledExactlyOnceWith()
    })

    expect(onMove).toHaveBeenCalledExactlyOnceWith(FAR, 0)
  })
})
