import { useKeyLabels } from '@/components/key-labels-context'
import { keyLabel } from '@/helpers/accelerator'

type KeyCapProps = Readonly<{
  token: string
}>

export const KeyCap = ({ token }: KeyCapProps) => {
  const printed = useKeyLabels()

  return (
    <kbd className="inline-flex h-cap min-w-cap items-center justify-center rounded-sm border border-border bg-card px-1.5 font-mono text-log leading-none font-medium text-foreground/90 keycap">
      {keyLabel(token, printed)}
    </kbd>
  )
}
