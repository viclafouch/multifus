import { Button } from '@multifus/retro'

type StepFenceProps = Readonly<{
  labels: readonly string[]
  current: number
  onGo: (rank: number) => void
}>

export const StepFence = ({ labels, current, onGo }: StepFenceProps) => {
  return (
    <ol className="relative flex h-fence items-start justify-center gap-6 fenceline">
      <span
        aria-hidden
        className="absolute inset-x-1 top-2.5 h-lath rounded-full rail"
      />
      <span
        aria-hidden
        className="absolute inset-x-1 top-5.5 h-lath rounded-full rail"
      />
      {labels.map((label, rank) => {
        return (
          <li key={label} className="relative">
            <Button
              variant="bare"
              aria-label={label}
              aria-current={rank === current ? 'step' : undefined}
              data-passed={rank < current ? '' : undefined}
              className="h-fence w-knob flex-col gap-0 rounded-none border-transparent p-0 hover:border-transparent hover:bg-transparent"
              onClick={() => {
                onGo(rank)
              }}
            >
              <span className="size-knob shrink-0 rounded-full knob group-hover/button:knob-lit group-aria-[current=step]/button:knob-lit group-aria-[current=step]/button:knob-here group-data-passed/button:knob-lit" />
              <span className="w-stake flex-1 rounded-b-xs stake" />
            </Button>
          </li>
        )
      })}
    </ol>
  )
}
