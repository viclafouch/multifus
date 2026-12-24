import React from 'react'
import type { Display } from '@/@types/display'
import { bannerScreens } from '@/lib/multifus'
import { forget } from '@/lib/utils'

export const useBannerScreens = () => {
  const [screens, setScreens] = React.useState<readonly Display[]>([])

  React.useEffect(() => {
    let isLive = true

    const read = async () => {
      const found = await bannerScreens()

      if (isLive) {
        setScreens(found)
      }
    }

    forget(read())

    return () => {
      isLive = false
    }
  }, [])

  return screens
}
