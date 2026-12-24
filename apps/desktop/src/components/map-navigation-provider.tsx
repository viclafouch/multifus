import type React from 'react'
import { MapNavigationContext } from '@/components/map-navigation-context'
import type { MapName } from '@/constants/world'

type MapNavigationProviderProps = Readonly<{
  onGo: (map: MapName) => void
  children: React.ReactNode
}>

export const MapNavigationProvider = ({
  onGo,
  children
}: MapNavigationProviderProps) => {
  return <MapNavigationContext value={onGo}>{children}</MapNavigationContext>
}
