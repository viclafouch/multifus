import type React from 'react'
import type { KeyLabels } from '@/@types/system'
import { KeyLabelsContext } from '@/components/key-labels-context'

type KeyLabelsProviderProps = Readonly<{
  labels: KeyLabels
  children: React.ReactNode
}>

export const KeyLabelsProvider = ({
  labels,
  children
}: KeyLabelsProviderProps) => {
  return <KeyLabelsContext value={labels}>{children}</KeyLabelsContext>
}
