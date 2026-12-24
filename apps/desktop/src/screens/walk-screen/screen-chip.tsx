import { t } from '@lingui/core/macro'
import { Button } from '@multifus/retro'
import type { Display } from '@/@types/display'

type ScreenChipProps = Readonly<{
  screen: Display
  rank: number
  isPicked: boolean
  onPick: () => void
}>

export const ScreenChip = ({
  screen,
  rank,
  isPicked,
  onPick
}: ScreenChipProps) => {
  return (
    <Button
      variant="bare"
      aria-pressed={isPicked}
      onClick={onPick}
      className="h-auto flex-col items-start gap-0.5 rounded-lg border border-border px-3 py-2 aria-pressed:border-primary/45 aria-pressed:bg-primary/8"
    >
      <span className="text-aside font-medium">
        {t({ message: `Écran ${rank}` })}
        {screen.primary ? (
          <span className="pl-1.5 text-mark text-muted-foreground">
            {t`principal`}
          </span>
        ) : null}
      </span>
      <span className="font-mono text-mark text-muted-foreground">
        {`${screen.width} × ${screen.height}`}
      </span>
    </Button>
  )
}
