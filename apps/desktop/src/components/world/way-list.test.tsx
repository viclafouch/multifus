import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@lingui/core'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WayList } from '@/components/world/way-list'
import { type MapName, MAP_NAMES, MAPS } from '@/constants/world'

describe('the ways of the clearing', () => {
  it('names each map, and the name stays the name of the button', () => {
    render(<WayList onGo={() => {}} />)

    for (const map of MAPS) {
      expect(
        screen.getByRole('button', { name: i18n._(MAP_NAMES[map]) })
      ).not.toBeNull()
    }
  })

  it('says which map was taken', async () => {
    const user = userEvent.setup()

    const onGo = vi.fn<(map: MapName) => void>()
    render(<WayList onGo={onGo} />)

    await user.click(screen.getByRole('button', { name: 'Déplacement rapide' }))

    expect(onGo).toHaveBeenCalledWith('walk')
  })
})
