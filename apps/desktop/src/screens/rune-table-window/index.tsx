import React from 'react'
import { TABLE_DRAWN_WIDTH } from '@/constants/runes'
import { useFittedScale } from '@/hooks/use-fitted-scale'
import { useMeasuredRatio } from '@/hooks/use-measured-ratio'
import { useRuneTableLook } from '@/hooks/use-rune-table-look'
import { useWindowDrag } from '@/hooks/use-window-drag'
import {
  closeRuneTable,
  moveRuneTable,
  runeTableMeasured,
  runeTableSettled
} from '@/lib/rune-table'
import { forget } from '@/lib/utils'
import { RuneSheet } from '@/screens/rune-table-window/rune-sheet'

const tellRatio = (ratio: number) => {
  forget(runeTableMeasured(ratio))
}

const moveTable = (byX: number, byY: number) => {
  forget(moveRuneTable(byX, byY))
}

const settleTable = () => {
  forget(runeTableSettled())
}

const closeTable = () => {
  forget(closeRuneTable())
}

export const RuneTableWindow = () => {
  const table = React.useRef<HTMLDivElement>(null)
  const drag = useWindowDrag({ onMove: moveTable, onSettle: settleTable })
  const look = useRuneTableLook()

  useFittedScale(TABLE_DRAWN_WIDTH)
  useMeasuredRatio(table, tellRatio)

  return <RuneSheet drag={drag} look={look} ref={table} onClose={closeTable} />
}
