import React from 'react'

type TaleProps = Readonly<{
  children: React.ReactNode
}>

export const Tale = ({ children }: TaleProps) => {
  return (
    <p className="relative w-full max-w-lintel self-center px-16 py-4 text-center text-motto text-balance text-cream">
      <span aria-hidden className="absolute inset-0 lintel" />
      <span aria-hidden className="seam" />
      <span className="relative engraved">{children}</span>
    </p>
  )
}
