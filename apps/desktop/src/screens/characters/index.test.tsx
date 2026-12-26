import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import type { Character } from '@/@types/roster'
import { TooltipProvider } from '@/components/ui/tooltip'
import {
  characterOf,
  displayOf,
  pending,
  waitForFrame,
  wheelSizeOf
} from '@/test/doubles'
import { askForLessMotion } from '@/test/media'

const bridge = {
  setLoopSeen: vi.fn(pending)
}

const wheelBridge = {
  wheelDisplay: vi.fn(),
  setWheelDiameter: vi.fn(pending),
  previewWheel: vi.fn(pending)
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

vi.mock(import('@/lib/wheel'), () => {
  return wheelBridge
})

const { CharactersScreen } = await import('@/screens/characters')

type ShowParams = {
  readonly characters?: readonly Character[]
  readonly isStill?: boolean
}

const show = async ({ characters = [], isStill = false }: ShowParams = {}) => {
  if (isStill) {
    askForLessMotion()
  }

  const display = displayOf()

  wheelBridge.wheelDisplay.mockResolvedValue(display)

  render(
    <TooltipProvider>
      <CharactersScreen
        characters={characters}
        paintPortraits
        wheel={wheelSizeOf()}
        shortcuts={[]}
        run={() => {}}
      />
    </TooltipProvider>
  )

  await waitForFrame('La roue au milieu de votre écran', display)
}

describe('the characters map', () => {
  it('unfolds the three moments of the player when the roster is empty', async () => {
    await show()

    const titles = screen.getAllByRole('listitem').map((row) => {
      return within(row).getByText(/^(Lancez|Entrez|Il arrive)/u).textContent
    })

    expect(titles).toStrictEqual([
      'Lancez le jeu',
      'Entrez en jeu',
      'Il arrive ici'
    ])
  })

  it('carries the wheel of the characters under the roster', async () => {
    await show({ characters: [characterOf({ nickname: 'Alpha' })] })

    expect(
      screen.getByRole('heading', { name: 'Roue des personnages' })
    ).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Voir en vrai' })).not.toBeNull()
  })

  it('shows the wheel to whoever does not have a single character yet', async () => {
    await show()

    expect(
      screen.getByRole('heading', { name: 'Roue des personnages' })
    ).not.toBeNull()
  })
})
