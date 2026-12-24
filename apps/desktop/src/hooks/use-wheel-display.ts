import React from 'react'
import type { Display } from '@/@types/display'
import { wheelDisplay } from '@/lib/multifus'
import { forget } from '@/lib/utils'

export const useWheelDisplay = () => {
  const [screen, setScreen] = React.useState<Display | null>(null)

  React.useEffect(() => {
    let isLive = true

    const read = async () => {
      const found = await wheelDisplay()

      if (isLive) {
        setScreen(found)
      }
    }

    forget(read())

    return () => {
      isLive = false
    }
  }, [])

  return screen
}
