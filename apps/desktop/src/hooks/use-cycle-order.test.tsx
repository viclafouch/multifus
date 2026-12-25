import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Sortable } from '@dnd-kit/dom/sortable'
import { act, renderHook } from '@testing-library/react'
import type { Character } from '@/@types/roster'
import type { Snapshot } from '@/@types/snapshot'
import { nicknamesOf } from '@/helpers/cycle'

const bridge = vi.hoisted(() => {
  return {
    reorder: vi.fn(() => {
      return new Promise<Snapshot>(() => {})
    })
  }
})

vi.mock(import('@/lib/multifus'), () => {
  return { reorder: bridge.reorder }
})

const { useCycleOrder } = await import('@/hooks/use-cycle-order')

const character = (nickname: string): Character => {
  return {
    nickname,
    gender: 'male',
    class: 'iop',
    color: null,
    main: false,
    excluded: false,
    online: true,
    relayed: true,
    shortcut: null,
    shortcutStatus: { kind: 'unbound' }
  }
}

const NICKNAMES = ['Alpha', 'Bravo', 'Charlie']

const ROSTER = NICKNAMES.map(character)

type RowMove = Readonly<{
  nickname: string
  from: number
  to: number
}>

const rowMoved = ({ nickname, from, to }: RowMove) => {
  const row = new Sortable({ id: nickname, index: to }, undefined)

  vi.spyOn(row, 'initialIndex', 'get').mockReturnValue(from)

  return row.draggable
}

const dragged = (move: RowMove) => {
  return { canceled: false, operation: { source: rowMoved(move) } }
}

const canceled = (move: RowMove) => {
  return { canceled: true, operation: { source: rowMoved(move) } }
}

const cycleOrder = (characters: readonly Character[]) => {
  return renderHook(
    ({ roster }) => {
      return useCycleOrder({ characters: roster, run: () => {} })
    },
    { initialProps: { roster: characters } }
  )
}

type CycleOrder = ReturnType<typeof cycleOrder>['result']

type DragEnd = Parameters<CycleOrder['current']['handleDragEnd']>[0]

const drop = (result: CycleOrder, end: DragEnd) => {
  act(() => {
    result.current.handleDragStart()
  })
  act(() => {
    result.current.handleDragEnd(end)
  })
}

describe('useCycleOrder', () => {
  beforeEach(() => {
    bridge.reorder.mockClear()
  })

  it('moves the dragged row and tells Rust about it', () => {
    const { result } = cycleOrder(ROSTER)

    drop(result, dragged({ nickname: 'Charlie', from: 2, to: 0 }))

    expect(nicknamesOf(result.current.rows)).toStrictEqual([
      'Charlie',
      'Alpha',
      'Bravo'
    ])
    expect(bridge.reorder).toHaveBeenCalledWith(['Charlie', 'Alpha', 'Bravo'])
  })

  it('moves nothing when the drag is given up', () => {
    const { result } = cycleOrder(ROSTER)

    drop(result, canceled({ nickname: 'Charlie', from: 2, to: 0 }))

    expect(nicknamesOf(result.current.rows)).toStrictEqual(NICKNAMES)
    expect(bridge.reorder).not.toHaveBeenCalled()
  })

  it('moves nothing when the row is put back where it was', () => {
    const { result } = cycleOrder(ROSTER)

    drop(result, dragged({ nickname: 'Charlie', from: 2, to: 2 }))

    expect(nicknamesOf(result.current.rows)).toStrictEqual(NICKNAMES)
    expect(bridge.reorder).not.toHaveBeenCalled()
  })

  it('holds the dragged order while the snapshot has not caught up with it', () => {
    const { result, rerender } = cycleOrder(ROSTER)

    drop(result, dragged({ nickname: 'Charlie', from: 2, to: 0 }))
    rerender({ roster: [...ROSTER] })

    expect(nicknamesOf(result.current.rows)).toStrictEqual([
      'Charlie',
      'Alpha',
      'Bravo'
    ])
  })

  it('hands back to Rust once it says the same thing', () => {
    const { result, rerender } = cycleOrder(ROSTER)

    drop(result, dragged({ nickname: 'Charlie', from: 2, to: 0 }))

    const settled = ['Charlie', 'Alpha', 'Bravo'].map(character)

    rerender({ roster: settled })

    expect(result.current.rows).toBe(settled)
  })
})
