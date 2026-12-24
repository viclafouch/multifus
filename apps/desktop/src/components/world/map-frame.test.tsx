import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { LoopsSeen } from '@/@types/loop'
import type { ScreenName } from '@/@types/snapshot'
import { MAPS } from '@/constants/world'
import { pending } from '@/test-doubles'

const bridge = {
  setLoopSeen: vi.fn(pending)
}

const motion = vi.hoisted(() => {
  return { matchIsStill: vi.fn() }
})

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

vi.mock(import('@/lib/motion'), async (importOriginal) => {
  return { ...(await importOriginal()), ...motion }
})

const { MapFrame } = await import('@/components/world/map-frame')

const MAPS_WITH_A_LOOP = [
  'characters',
  'autoFocus',
  'walk',
  'runeTable',
  'relay'
]

const BUTTON = 'Voir la vidéo'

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
  it('puts the video button in the same place, on the only maps that have one', () => {
    motion.matchIsStill.mockReturnValue(false)

    for (const map of MAPS) {
      const view = render(frameOf(map, SEEN))
      const isOffered = screen.queryByRole('button', { name: BUTTON }) !== null

      expect([map, isOffered]).toStrictEqual([
        map,
        MAPS_WITH_A_LOOP.includes(map)
      ])

      view.unmount()
    }
  })

  it('gives its fresh video to the next map, which peeks and records in its turn', async () => {
    const user = userEvent.setup()

    motion.matchIsStill.mockReturnValue(true)

    const view = render(frameOf('characters', { ...SEEN, walk: false }))

    expect(screen.queryByRole('button', { name: HIDE })).toBeNull()

    view.rerender(frameOf('walk', { ...SEEN, walk: false }))

    await user.click(screen.getByRole('button', { name: HIDE }))

    expect(bridge.setLoopSeen).toHaveBeenCalledExactlyOnceWith('walk')
  })
})
