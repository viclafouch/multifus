import React from 'react'
import type { KeyLabels } from '@/@types/system'

const NO_LABELS: KeyLabels = {}

export const KeyLabelsContext = React.createContext<KeyLabels>(NO_LABELS)

export const useKeyLabels = () => {
  return React.useContext(KeyLabelsContext)
}
