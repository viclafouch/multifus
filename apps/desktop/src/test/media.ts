import { vi } from 'vitest'
import { ignore } from '@/lib/utils'

class StillMediaQueryList extends EventTarget implements MediaQueryList {
  onchange = null
  readonly matches: boolean
  readonly media: string

  constructor(media: string, matches = false) {
    super()
    this.media = media
    this.matches = matches
  }

  addListener = ignore
  removeListener = ignore
}

export const mediaOf = (query: string, matches = false) => {
  return new StillMediaQueryList(query, matches)
}

export const askForLessMotion = () => {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    return mediaOf(query, query.includes('prefers-reduced-motion'))
  })
}
