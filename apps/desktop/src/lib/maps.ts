type Maps = typeof import('@/screens/current-map')

let loadedMaps: Maps | null = null
let loadingMaps: Promise<Maps> | null = null

const importMaps = async () => {
  loadedMaps = await import('@/screens/current-map')

  return loadedMaps
}

export const loadMaps = () => {
  loadingMaps ??= importMaps()

  return loadingMaps
}

export const mapsInMemory = () => {
  return loadedMaps
}
