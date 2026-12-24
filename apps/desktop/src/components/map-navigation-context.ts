import React from 'react'
import type { MapName } from '@/constants/world'
import { ignore } from '@/lib/utils'

export const MapNavigationContext =
  React.createContext<(map: MapName) => void>(ignore)

export const useGoToMap = () => {
  return React.useContext(MapNavigationContext)
}
