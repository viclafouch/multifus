import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cn } from '@multifus/retro'

type TickProps = SwitchPrimitive.Root.Props

export const Tick = ({ className, ...props }: TickProps) => {
  return (
    <SwitchPrimitive.Root
      data-slot="tick"
      className={cn('tick size-tick shrink-0 sighted', className)}
      {...props}
    />
  )
}
