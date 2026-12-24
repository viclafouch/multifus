import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cn } from '../cn'
import { type ButtonLook, buttonVariants } from './button-variants'

type ButtonProps = ButtonPrimitive.Props & ButtonLook

export const Button = ({ className, variant, size, ...props }: ButtonProps) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}
