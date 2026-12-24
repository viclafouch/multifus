import { describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RuneTableStatus } from '@/@types/rune'
import type { ShortcutBinding } from '@/@types/shortcuts'
import {
  APPLE_AGENT,
  WINDOWS_AGENT,
  itemAt,
  pending,
  snapshotOf,
  speakFrench,
  textsOf
} from '@/test-doubles'

const bridge = {
  sizeRuneTable: vi.fn(pending),
  fadeRuneTable: vi.fn(pending),
  setRuneTableTransparency: vi.fn(pending),
  setRuneTableWidth: vi.fn(pending),
  setRuneTableEverywhere: vi.fn(pending),
  previewRuneTable: vi.fn(pending),
  recallRuneTable: vi.fn(pending),
  setLoopSeen: vi.fn(pending)
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const RUNE_TABLE: RuneTableStatus = snapshotOf().runeTable

const ONE_STEP_WIDER = RUNE_TABLE.width + RUNE_TABLE.step

const FULL_SCREEN_LINE =
  'Le tableau ne s’affiche pas sur un client en plein écran. Forgez dans une fenêtre agrandie.'

const runeTableShortcut = (accelerator: string | null): ShortcutBinding => {
  return {
    action: 'runeTable',
    accelerator,
    status: accelerator === null ? { kind: 'unbound' } : { kind: 'registered' },
    isDefault: true
  }
}

type ShowParams = {
  readonly runeTable?: RuneTableStatus
  readonly shortcuts?: readonly ShortcutBinding[]
  readonly agent?: string
}

const show = async ({
  runeTable = RUNE_TABLE,
  shortcuts = [runeTableShortcut('Control+Shift+KeyR')],
  agent = WINDOWS_AGENT
}: ShowParams = {}) => {
  vi.resetModules()
  vi.stubGlobal('navigator', { userAgent: agent })

  await speakFrench()

  const { RuneTableScreen } = await import('@/screens/rune-table')

  render(
    <RuneTableScreen
      runeTable={runeTable}
      shortcuts={shortcuts}
      run={() => {}}
    />
  )
}

const gaugeNamed = (label: string) => {
  const named = screen.getByText(label)
  const found = screen
    .getAllByRole('slider', { hidden: true })
    .find((slider) => {
      return slider.getAttribute('aria-labelledby') === named.id
    })

  if (found === undefined) {
    throw new Error(`No gauge named ${label}`)
  }

  return found
}

const gauge = () => {
  return gaugeNamed('Taille')
}

const veil = () => {
  return gaugeNamed('Transparence')
}

describe('the rune table screen', () => {
  it('recalls the combination, without saying anything more than it', async () => {
    await show()

    expect(screen.getByText('Ctrl')).not.toBeNull()
    expect(screen.queryByText('au maintien')).toBeNull()
    expect(
      screen.queryByText(
        'Sans touches, le tableau ne s’affiche plus. Posez-en dans l’écran Raccourcis.'
      )
    ).toBeNull()
  })

  it('says at the top that the table no longer shows without a combination', async () => {
    await show({ shortcuts: [runeTableShortcut(null)] })

    expect(
      screen.getByText(
        'Sans touches, le tableau ne s’affiche plus. Posez-en dans l’écran Raccourcis.'
      )
    ).not.toBeNull()
  })

  it('carries the width gauge, its bounds and the current value', async () => {
    await show()

    expect(gauge().getAttribute('min')).toBe('320')
    expect(gauge().getAttribute('max')).toBe('560')
    expect(gauge().getAttribute('step')).toBe('20')
    expect(gauge().getAttribute('aria-valuenow')).toBe('420')
    expect(screen.getByText('420 px')).not.toBeNull()
  })

  it('pushes the size to the preview while it is touched, and records it once released', async () => {
    const user = userEvent.setup()

    await show()

    act(() => {
      gauge().focus()
    })
    await user.keyboard('{ArrowRight}')

    expect(await screen.findByText('440 px')).not.toBeNull()

    expect(bridge.sizeRuneTable).toHaveBeenCalledWith(ONE_STEP_WIDER)
    expect(bridge.setRuneTableWidth).toHaveBeenCalledWith(ONE_STEP_WIDER)
  })

  it('carries the transparency gauge, from the full table to the ghost table', async () => {
    await show()

    expect(veil().getAttribute('min')).toBe('0')
    expect(veil().getAttribute('max')).toBe('100')
    expect(veil().getAttribute('step')).toBe('5')
    expect(veil().getAttribute('aria-valuenow')).toBe('0')
  })

  it('lightens the table while it is touched, and records it only once released', async () => {
    const user = userEvent.setup()

    await show()

    act(() => {
      veil().focus()
    })
    await user.keyboard('{ArrowRight}')

    expect(await screen.findByText('5 %')).not.toBeNull()

    expect(bridge.fadeRuneTable).toHaveBeenCalledWith(RUNE_TABLE.veilStep)
    expect(bridge.setRuneTableTransparency).toHaveBeenCalledWith(
      RUNE_TABLE.veilStep
    )
  })

  it('carries the switch of the other characters, off at the start', async () => {
    const user = userEvent.setup()

    await show()

    const everywhere = screen.getByRole('switch', {
      name: 'Afficher sur tous les personnages connectés'
    })

    expect(everywhere.getAttribute('aria-checked')).toBe('false')

    await user.click(everywhere)

    expect(bridge.setRuneTableEverywhere).toHaveBeenCalledWith(true)
  })

  it('turns off the switch that is on', async () => {
    const user = userEvent.setup()

    await show({ runeTable: { ...RUNE_TABLE, everywhere: true } })

    await user.click(
      screen.getByRole('switch', {
        name: 'Afficher sur tous les personnages connectés'
      })
    )

    expect(bridge.setRuneTableEverywhere).toHaveBeenCalledWith(false)
  })

  it('lays the real table on the button, and does not offer a second one', async () => {
    const user = userEvent.setup()

    await show()

    const posers = screen.getAllByRole('button', { name: 'Voir en vrai' })

    await user.click(itemAt(posers, 0))

    expect(bridge.previewRuneTable).toHaveBeenCalledExactlyOnceWith()
    expect(posers).toHaveLength(1)
  })

  it('brings back the table pushed off the screen to the corner of the client', async () => {
    const user = userEvent.setup()

    await show()

    await user.click(screen.getByRole('button', { name: 'Remettre' }))

    expect(bridge.recallRuneTable).toHaveBeenCalledExactlyOnceWith()
  })

  describe('the warning about full screen', () => {
    it('stands inside the preview plate, on a Mac', async () => {
      await show({ agent: APPLE_AGENT })

      expect(textsOf('.note-warning').join('')).toContain(FULL_SCREEN_LINE)
    })

    it('says nothing on Windows', async () => {
      await show({ agent: WINDOWS_AGENT })

      expect(screen.queryByText(FULL_SCREEN_LINE)).toBeNull()
    })
  })
})
