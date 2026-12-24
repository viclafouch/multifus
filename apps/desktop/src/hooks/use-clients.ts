import React from 'react'
import type { Clients } from '@/@types/snapshot'
import { clients, onClients, watchClients } from '@/lib/multifus'
import { forget } from '@/lib/utils'

const closeOnceOpened = async (opened: Promise<() => void>) => {
  try {
    const stop = await opened

    stop()
  } finally {
    forget(watchClients(false))
  }
}

export const useClients = () => {
  const [counted, setCounted] = React.useState<Clients | null>(null)

  React.useEffect(() => {
    let isLive = true

    const remember = (found: Clients) => {
      if (isLive) {
        setCounted(found)
      }
    }

    const open = async () => {
      const stop = await onClients(remember)

      await watchClients(true)

      remember(await clients())

      return stop
    }

    const opened = open()

    forget(opened)

    return () => {
      isLive = false

      forget(closeOnceOpened(opened))
    }
  }, [])

  return counted
}
