import React from 'react'
import type { Snapshot } from '@/@types/snapshot'
import { onSnapshot, snapshot as readSnapshot } from '@/lib/multifus'
import { forget } from '@/lib/utils'

const replacedBy = (next: Snapshot) => {
  return (current: Snapshot | null) => {
    if ((current?.scanned ?? false) && !next.scanned) {
      return current
    }

    return next
  }
}

export const useMultifus = () => {
  const [snapshot, setSnapshot] = React.useState<Snapshot | null>(null)

  React.useEffect(() => {
    let isLive = true
    let unlisten: (() => void) | null = null

    const subscribe = async () => {
      const stop = await onSnapshot((next) => {
        if (isLive) {
          setSnapshot(replacedBy(next))
        }
      })

      if (isLive) {
        unlisten = stop
      } else {
        stop()
      }

      const first = await readSnapshot()

      if (isLive) {
        setSnapshot((current) => {
          return current ?? first
        })
      }
    }

    forget(subscribe())

    return () => {
      isLive = false
      unlisten?.()
    }
  }, [])

  const follow = async (action: Promise<Snapshot>) => {
    setSnapshot(replacedBy(await action))
  }

  const run = (action: Promise<Snapshot>) => {
    forget(follow(action))
  }

  return { snapshot, run }
}
