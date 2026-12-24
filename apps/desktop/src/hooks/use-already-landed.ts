import React from 'react'
import { LANDING_ANIMATIONS } from '@/constants/world'

const matchIsLandingIn = (seat: HTMLElement, animation: Animation) => {
  return (
    animation instanceof CSSAnimation &&
    LANDING_ANIMATIONS.has(animation.animationName) &&
    animation.effect instanceof KeyframeEffect &&
    animation.effect.target !== null &&
    seat.contains(animation.effect.target)
  )
}

export const useAlreadyLanded = (seat: React.RefObject<HTMLElement | null>) => {
  React.useLayoutEffect(() => {
    const element = seat.current

    if (element === null) {
      return
    }

    for (const animation of document.getAnimations()) {
      if (matchIsLandingIn(element, animation)) {
        animation.finish()
      }
    }
  }, [seat])
}
