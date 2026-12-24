import React from 'react'
import { loadMaps } from '@/lib/maps'
import { windowPainted } from '@/lib/multifus'
import { forget } from '@/lib/utils'

const matchIsDrawn = (image: HTMLImageElement) => {
  return getComputedStyle(image).opacity !== '0'
}

const showOnceSettled = async () => {
  await document.fonts.ready

  const decodings = [...document.images]
    .filter(matchIsDrawn)
    .map(async (image) => {
      return image.decode()
    })

  await Promise.allSettled(decodings)
  await windowPainted()
}

const showThenLoadMaps = async () => {
  try {
    await showOnceSettled()
  } finally {
    await loadMaps()
  }
}

export const useShowWhenPainted = (isReady: boolean) => {
  React.useEffect(() => {
    if (!isReady) {
      return
    }

    forget(showThenLoadMaps())
  }, [isReady])
}
