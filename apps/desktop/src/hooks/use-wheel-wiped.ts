import React from 'react'
import { afterPaint } from '@/lib/paint'
import { forget, ignore } from '@/lib/utils'
import { wheelWiped } from '@/lib/wheel'

export const useWheelWiped = (generation: number | null) => {
  React.useEffect(() => {
    if (generation === null) {
      return ignore
    }

    return afterPaint(() => {
      forget(wheelWiped(generation))
    })
  }, [generation])
}
