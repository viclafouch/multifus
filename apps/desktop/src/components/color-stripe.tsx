import { cn } from '@multifus/retro'
import type { Color } from '@/@types/roster'
import { COLOR_TINTS } from '@/constants/colors'

type ColorStripeProps = Readonly<{
  color: Color
  className?: string
}>

export const ColorStripe = ({ color, className }: ColorStripeProps) => {
  return (
    <span
      aria-hidden
      className={cn(
        'w-stripe shrink-0 rounded-full stripe',
        COLOR_TINTS[color],
        className
      )}
    />
  )
}
