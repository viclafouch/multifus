import React from 'react'

const LINGER = 180

const TIP_WIDE = 288

const TIP_EDGE = 8

type Spot = Readonly<{
  left: number
  top: number
  wide: number
}>

const spotOn = (anchor: HTMLElement): Spot => {
  const box = anchor.getBoundingClientRect()
  const wide = Math.min(TIP_WIDE, window.innerWidth - TIP_EDGE * 2)
  const middle = box.left + box.width / 2

  return {
    left: Math.min(
      Math.max(middle, TIP_EDGE + wide / 2),
      window.innerWidth - TIP_EDGE - wide / 2
    ),
    top: box.top,
    wide
  }
}

export const useTip = () => {
  const [spot, setSpot] = React.useState<Spot | null>(null)
  const leaving = React.useRef<number | null>(null)
  const bubble = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const close = () => {
      setSpot(null)
    }

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSpot(null)
      }
    }

    if (spot !== null) {
      window.addEventListener('scroll', close, true)
      window.addEventListener('resize', close)
      window.addEventListener('keydown', escape)
    }

    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', escape)
    }
  }, [spot])

  React.useEffect(() => {
    return () => {
      if (leaving.current !== null) {
        window.clearTimeout(leaving.current)
      }
    }
  }, [])

  const cancelLeaving = () => {
    if (leaving.current !== null) {
      window.clearTimeout(leaving.current)
      leaving.current = null
    }
  }

  const show = (event: React.SyntheticEvent<HTMLElement>) => {
    cancelLeaving()
    setSpot(spotOn(event.currentTarget))
  }

  const toggle = (event: React.SyntheticEvent<HTMLElement>) => {
    const anchor = event.currentTarget

    cancelLeaving()
    setSpot((shown) => {
      return shown === null ? spotOn(anchor) : null
    })
  }

  const hide = () => {
    cancelLeaving()
    leaving.current = window.setTimeout(() => {
      if (bubble.current?.matches(':hover')) {
        hide()
      } else {
        setSpot(null)
      }
    }, LINGER)
  }

  return { spot, bubble, show, toggle, hide }
}
