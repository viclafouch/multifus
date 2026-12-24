import React from 'react'
import { loadMaps, mapsInMemory } from '@/lib/maps'
import type { CurrentMap as LoadedMap } from '@/screens/current-map'

type DeferredMapProps = React.ComponentProps<typeof LoadedMap>

export const DeferredMap = (props: DeferredMapProps) => {
  const { CurrentMap } = mapsInMemory() ?? React.use(loadMaps())

  return <CurrentMap {...props} />
}
