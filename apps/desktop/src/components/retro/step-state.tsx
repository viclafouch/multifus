import type { KnownCheck } from '@/@types/onboarding'

export type StateMark = KnownCheck | 'reading'

type StepStateProps = Readonly<{
  check: StateMark
  line: string
}>

export const StepState = ({ check, line }: StepStateProps) => {
  return (
    <p
      data-check={check}
      className="flex badge items-center gap-2.5 text-aside font-medium"
    >
      <span aria-hidden className="size-2 shrink-0 rounded-full pip" />
      {line}
    </p>
  )
}
