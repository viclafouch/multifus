import { afterEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '@lingui/react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RivalTable } from '@/components/rival-table'
import {
  PEEK_TRAITS,
  RIVAL_IDS,
  RIVALS,
  TRAIT_IDS,
  TRAIT_NAMES
} from '@/constants/rivals'
import { SPEAKERS } from '@/lib/i18n'
import { HOVER } from '@/lib/media'

const HALF_NOTE = 'Sur Mac, l’outil se dit lui-même en bêta.'

const CELL_SIDE = 22

const pixels = (written: string) => {
  return Number(written.replace('px', ''))
}

const pointAt = (kind: 'cursor' | 'finger') => {
  vi.stubGlobal('matchMedia', (query: string) => {
    return {
      matches: query === HOVER && kind === 'cursor',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {}
    }
  })
}

const show = (isPeek = false) => {
  return render(
    <I18nProvider i18n={SPEAKERS.fr}>
      <RivalTable isPeek={isPeek} />
    </I18nProvider>
  )
}

const firstHalfCell = () => {
  const [asked] = screen.getAllByRole('button')

  if (asked === undefined) {
    throw new Error('the table lays no half cell')
  }

  return asked
}

describe('the table of the comparison', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('gives its column to Multifus', () => {
    show()

    expect(screen.getByRole('columnheader', { name: 'Multifus' })).toBeDefined()
  })

  it.each(RIVAL_IDS)('leads to the code of %s, in another tab', (rival) => {
    show()

    const { name, code } = RIVALS[rival]
    const link = screen.getByRole('link', { name: new RegExp(`^${name}`, 'u') })

    expect(link.getAttribute('href')).toBe(code)
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it.each(TRAIT_IDS)('lays the %s row', (trait) => {
    show()

    expect(
      screen.getByRole('rowheader', {
        name: SPEAKERS.fr._(TRAIT_NAMES[trait])
      })
    ).toBeDefined()
  })

  it('says no under Multifus where Multifus does nothing', () => {
    show()

    const row = screen.getByRole('row', {
      name: /Fenêtres rangées côte à côte/u
    })
    const [mine] = within(row).getAllByRole('img')

    expect(mine?.getAttribute('aria-label')).toBe('non')
  })

  it('says each cell in full words', () => {
    show()

    expect(screen.getAllByRole('img', { name: 'oui' }).length).toBeGreaterThan(
      0
    )
    expect(screen.getAllByRole('img', { name: 'non' }).length).toBeGreaterThan(
      0
    )
    expect(
      screen.getAllByRole('img', { name: 'à moitié' }).length
    ).toBeGreaterThan(0)
  })

  it('delivers the reason of a half cell without it being hovered', () => {
    show()

    expect(screen.getByText(HALF_NOTE)).toBeDefined()
  })

  it('gives Multifus the reason it gives a rival on published code', () => {
    show()

    expect(
      screen.getAllByText('Code publié, sans licence libre.')
    ).toHaveLength(2)
  })

  it('raises the bubble when the cursor lands on a half cell', async () => {
    const user = userEvent.setup()

    pointAt('cursor')
    show()

    const asked = firstHalfCell()

    expect(screen.queryByRole('tooltip')).toBeNull()

    await user.hover(asked)

    expect(screen.getByRole('tooltip').textContent).toBe(HALF_NOTE)

    await user.unhover(asked)

    await waitFor(() => {
      expect(screen.queryByRole('tooltip')).toBeNull()
    })
  })

  it('opens and shuts the bubble under a finger', async () => {
    const user = userEvent.setup()

    pointAt('finger')
    show()

    const asked = firstHalfCell()

    await user.click(asked)

    expect(screen.getByRole('tooltip').textContent).toBe(HALF_NOTE)

    await user.click(asked)

    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('keeps the bubble inside the screen near an edge', async () => {
    const user = userEvent.setup()

    pointAt('finger')
    show()

    const asked = firstHalfCell()

    asked.getBoundingClientRect = () => {
      return DOMRect.fromRect({
        x: window.innerWidth - CELL_SIDE / 2,
        width: CELL_SIDE,
        height: CELL_SIDE
      })
    }

    await user.click(asked)

    const bubble = screen.getByRole('tooltip')
    const wide = pixels(bubble.style.getPropertyValue('--tip-wide'))
    const left = pixels(bubble.style.left)

    expect(left + wide / 2).toBeLessThanOrEqual(window.innerWidth)
    expect(left - wide / 2).toBeGreaterThanOrEqual(0)
  })

  it('dates its record in French', () => {
    show()

    expect(screen.getByText(/21 septembre 2026/u)).toBeDefined()
  })

  it('holds back most of its rows in a peek', () => {
    show(true)

    expect(PEEK_TRAITS.length).toBeLessThan(TRAIT_IDS.length)
    expect(screen.getAllByRole('rowheader')).toHaveLength(PEEK_TRAITS.length)
  })

  it('leaves no bubble to open under the veil of its peek', () => {
    show(true)

    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})
