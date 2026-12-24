import { ArrowUpRight } from 'lucide-react'
import { Button, type ButtonLook } from '@multifus/retro'
import { forget } from '@/lib/utils'

type LinkButtonProps = Readonly<{
  label: string
  onOpen: () => Promise<null>
  variant?: ButtonLook['variant']
  size?: ButtonLook['size']
}>

export const LinkButton = ({
  label,
  onOpen,
  variant = 'slate',
  size = 'sm'
}: LinkButtonProps) => {
  const handleClick = () => {
    forget(onOpen())
  }

  return (
    <Button variant={variant} size={size} onClick={handleClick}>
      {label}
      <ArrowUpRight aria-hidden className="size-3" strokeWidth={2.5} />
    </Button>
  )
}
