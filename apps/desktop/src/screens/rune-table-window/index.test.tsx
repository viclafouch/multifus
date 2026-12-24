import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@lingui/core'
import { RUNE_FAMILY_IDS } from '@multifus/runes'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RUNE_FAMILY_NAMES, TABLE_DRAWN_WIDTH } from '@/constants/runes'
import { dragTo, itemAt, pending, pressAt, releaseAt } from '@/test/doubles'

const bridge = {
  moveRuneTable: vi.fn(pending),
  runeTableLook: vi.fn(async () => {
    return LOOK
  }),
  onRuneTableLook: vi.fn(async () => {
    return () => {}
  }),
  runeTableSettled: vi.fn(pending),
  runeTableMeasured: vi.fn(pending),
  closeRuneTable: vi.fn(pending)
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { RuneTableWindow } = await import('@/screens/rune-table-window')

const TABLE_HEIGHT = 647.4

const LOOK = 0.4

const standing = (height: number) => {
  return vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(0, 0, TABLE_DRAWN_WIDTH, height))
}

const show = () => {
  render(<RuneTableWindow />)
}

const table = () => {
  return screen.getByRole('group', { name: 'Tableau des runes' })
}

const START = { x: 200, y: 200 }

const AWAY = { x: 260, y: 240 }

const ONE_PIXEL_AWAY = { x: 201, y: 200 }

describe('the rune table laid on the game', () => {
  it('carries its title and the five families', () => {
    show()

    expect(screen.getByText('Tableau des runes')).not.toBeNull()

    for (const family of RUNE_FAMILY_IDS) {
      expect(
        screen.getByRole('columnheader', {
          name: i18n._(RUNE_FAMILY_NAMES[family])
        })
      ).not.toBeNull()
    }
  })

  it('writes each stat of the source, and its weight', () => {
    show()

    expect(screen.getByRole('rowheader', { name: 'Vitalité' })).not.toBeNull()
    expect(screen.getByRole('rowheader', { name: 'Pods' })).not.toBeNull()
    expect(
      screen.getByRole('rowheader', { name: 'Ine / Fo / Age / Cha' })
    ).not.toBeNull()
    expect(screen.getAllByText('100')).not.toHaveLength(0)
  })

  it('tells its shape to Rust, which draws the height of the window from it', () => {
    const measured = standing(TABLE_HEIGHT)

    show()
    measured.mockRestore()

    expect(bridge.runeTableMeasured).toHaveBeenCalledWith(
      TABLE_HEIGHT / TABLE_DRAWN_WIDTH
    )
  })

  it('is grabbed by a number of the table as by an edge', async () => {
    const user = userEvent.setup()

    show()

    const weight = itemAt(screen.getAllByText('100'), 0)

    await user.pointer([pressAt(weight, START), dragTo(table(), AWAY)])

    await waitFor(() => {
      expect(bridge.moveRuneTable).toHaveBeenCalledWith(
        AWAY.x - START.x,
        AWAY.y - START.y
      )
    })
  })

  it('writes nothing on a clean click, without a pixel of drift', async () => {
    const user = userEvent.setup()

    show()

    await user.pointer([
      pressAt(table(), START),
      dragTo(table(), ONE_PIXEL_AWAY),
      releaseAt(table(), ONE_PIXEL_AWAY)
    ])

    expect(bridge.moveRuneTable).not.toHaveBeenCalled()
    expect(bridge.runeTableSettled).not.toHaveBeenCalled()
  })

  it('records the place once the table is released', async () => {
    const user = userEvent.setup()

    show()

    await user.pointer([
      pressAt(table(), START),
      dragTo(table(), AWAY),
      releaseAt(table(), AWAY)
    ])

    await waitFor(() => {
      expect(bridge.runeTableSettled).toHaveBeenCalledExactlyOnceWith()
    })
  })

  it('closes on the cross, and the cross never moves it', async () => {
    const user = userEvent.setup()

    show()

    const cross = screen.getByRole('button', {
      name: 'Fermer le tableau des runes'
    })

    await user.pointer([
      pressAt(cross, START),
      dragTo(table(), AWAY),
      releaseAt(table(), AWAY)
    ])
    await user.click(cross)

    expect(bridge.moveRuneTable).not.toHaveBeenCalled()
    expect(bridge.closeRuneTable).toHaveBeenCalledExactlyOnceWith()
  })

  it('carries the veil Rust gives it, without changing anything else', async () => {
    show()

    await waitFor(() => {
      expect(table().getAttribute('style')).toContain(`opacity: ${LOOK}`)
    })
  })

  it('says an empty cell is a rune that does not exist', () => {
    show()

    expect(screen.getAllByText('La rune n’existe pas')).not.toHaveLength(0)
  })
})
