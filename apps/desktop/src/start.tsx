import { ErrorBoundary } from '@/components/error-boundary'
import { CLEARING } from '@/constants/world'
import { lastSeenMap } from '@/lib/map-memory'
import { loadMaps } from '@/lib/maps'
import { App } from './app'
import { mount } from './boot'

const mountApp = () => {
  mount(
    'index.html',
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  )
}

const mountOnceMapsLoaded = async () => {
  await Promise.allSettled([loadMaps()])

  mountApp()
}

export const start = () => {
  if (lastSeenMap() === CLEARING) {
    mountApp()
  } else {
    void mountOnceMapsLoaded()
  }
}
