import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { LoopsSeen } from '@/@types/loop'
import type { ScreenName } from '@/@types/snapshot'
import { pending } from '@/test/doubles'
import { askForLessMotion } from '@/test/media'

const bridge = {
  setLoopSeen: vi.fn(pending)
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { MapFrame } = await import('@/components/world/map-frame')

const HIDE = 'Cacher l’aperçu'

const frameOf = (map: ScreenName, loopsSeen: LoopsSeen) => {
  return (
    <MapFrame map={map} loopsSeen={loopsSeen} onLeave={() => {}} run={() => {}}>
      <p>La map</p>
    </MapFrame>
  )
}

const SEEN: LoopsSeen = {
  wheel: true,
  walk: true,
  runeTable: true,
  autoFocus: true,
  relay: true
}

describe('the frame of a map', () => {
  it('gives its fresh video to the next map, which peeks and records in its turn', async () => {
    const user = userEvent.setup()

    askForLessMotion()

    const view = render(frameOf('characters', { ...SEEN, walk: false }))

    expect(screen.queryByRole('button', { name: HIDE })).toBeNull()

    view.rerender(frameOf('walk', { ...SEEN, walk: false }))

    await user.click(screen.getByRole('button', { name: HIDE }))

    expect(bridge.setLoopSeen).toHaveBeenCalledExactlyOnceWith('walk')
  })
})
