import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Display } from '@/@types/display'
import type { ShortcutBinding } from '@/@types/shortcuts'
import type { BannerPlace } from '@/@types/walk'
import {
  FULL_SCREEN_SYSTEMS,
  WINDOWS_AGENT,
  displayOf,
  itemAt,
  keyCapsOf,
  notesSaying,
  pending,
  speakFrench,
  waitForFrame
} from '@/test/doubles'

const bridge = {
  setWalkEnabled: vi.fn(pending),
  setLoopSeen: vi.fn(pending),
  setBannerCorner: vi.fn(pending),
  setBannerScreen: vi.fn(pending),
  bannerScreens: vi.fn()
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const LAPTOP = displayOf()

const TELEVISION = displayOf({
  name: 'DELL U2720Q',
  width: 3840,
  height: 2160,
  primary: false
})

const ULTRAWIDE = displayOf({
  name: 'LG 34WN750',
  width: 3440,
  height: 1440,
  primary: false
})

const walkShortcut = (accelerator: string | null): ShortcutBinding => {
  return {
    action: 'walk',
    accelerator,
    status: accelerator === null ? { kind: 'unbound' } : { kind: 'registered' },
    isDefault: true
  }
}

const DEFAULT_PLACE = {
  corner: 'bottomRight',
  screen: null
} as const satisfies BannerPlace

type ScreenParams = {
  readonly enabled?: boolean
  readonly banner?: BannerPlace
  readonly shortcuts?: readonly ShortcutBinding[]
  readonly agent?: string
}

const walkScreen = async ({
  enabled = false,
  banner = DEFAULT_PLACE,
  shortcuts = [],
  agent = WINDOWS_AGENT
}: ScreenParams = {}) => {
  vi.resetModules()
  vi.stubGlobal('navigator', { userAgent: agent })

  await speakFrench()

  const { WalkScreen } = await import('@/screens/walk-screen')

  return (
    <WalkScreen
      walk={{ enabled, banner }}
      shortcuts={shortcuts}
      run={() => {}}
    />
  )
}

type ShowParams = ScreenParams & {
  readonly screens?: readonly Display[]
}

const FULL_SCREEN_LINE =
  'Sur Mac, Multifus tourne mieux sans plein écran : gardez tous vos clients Dofus Retro sur le même bureau, en fenêtre agrandie.'

const show = async ({
  screens = [LAPTOP],
  banner = DEFAULT_PLACE,
  ...params
}: ShowParams = {}) => {
  const carrier =
    screens.find(({ name }) => {
      return name === banner.screen
    }) ?? itemAt(screens, 0)

  bridge.bannerScreens.mockResolvedValue([...screens])

  render(await walkScreen({ banner, ...params }))

  await waitForFrame('Le coin', carrier)
}

const cornerNamed = (label: string) => {
  return screen.getByRole('button', { name: label })
}

const chipNamed = (rank: number) => {
  return screen.getByRole('button', {
    name: new RegExp(`^Écran ${rank}`, 'u')
  })
}

describe('the Quick move screen', () => {
  it('turns it on when the switch is moved', async () => {
    const user = userEvent.setup()

    await show({ enabled: false })

    await user.click(screen.getByRole('switch', { name: 'Déplacement rapide' }))

    expect(bridge.setWalkEnabled).toHaveBeenCalledWith(true)
  })

  it('says it is on, and what the clicks are worth', async () => {
    await show({ enabled: true })

    expect(screen.getByText('Allumé')).not.toBeNull()
    expect(
      screen.getByText('Chaque clic gauche affiche le personnage suivant.')
    ).not.toBeNull()
    expect(screen.queryByText('Éteint')).toBeNull()
  })

  it('says it is off, and what the clicks are worth', async () => {
    await show({ enabled: false })

    expect(screen.getByText('Éteint')).not.toBeNull()
    expect(
      screen.getByText('Vos clics ne changent pas de personnage.')
    ).not.toBeNull()
    expect(screen.queryByText('Allumé')).toBeNull()
  })

  describe('the recall of the shortcut', () => {
    it('draws the keys of the shortcut', async () => {
      await show({ shortcuts: [walkShortcut('Control+Shift+KeyW')] })

      expect(keyCapsOf()).toStrictEqual(['Ctrl', 'Maj', 'W'])
    })

    it('says there is none while nothing is set', async () => {
      await show({ shortcuts: [walkShortcut(null)] })

      expect(screen.getByText('Aucune')).not.toBeNull()
      expect(keyCapsOf()).toStrictEqual([])
    })

    it('says there is none when it is not in the list', async () => {
      await show({
        shortcuts: [
          {
            action: 'next',
            accelerator: 'Alt+KeyN',
            status: { kind: 'registered' },
            isDefault: true
          }
        ]
      })

      expect(screen.getByText('Aucune')).not.toBeNull()
    })
  })

  it.each(FULL_SCREEN_SYSTEMS)(
    'shows $shown about full screen on $system',
    async ({ agent, shown }) => {
      await show({ agent })

      expect(notesSaying(FULL_SCREEN_LINE)).toStrictEqual(shown)
    }
  )

  describe('the corner of the banner', () => {
    it('draws the screen at the format of the one that carries the banner', async () => {
      await show({
        screens: [ULTRAWIDE],
        banner: { corner: 'topLeft', screen: ULTRAWIDE.name }
      })

      const monitor = screen.getByRole('group', {
        name: 'Le coin'
      })

      expect(monitor.style.aspectRatio).toBe(
        `${ULTRAWIDE.width / ULTRAWIDE.height} / 1`
      )
    })

    it('shows the current corner as chosen, and only it', async () => {
      await show({ banner: { corner: 'topLeft', screen: null } })

      expect(cornerNamed('En haut à gauche').getAttribute('aria-pressed')).toBe(
        'true'
      )
      expect(cornerNamed('En bas à droite').getAttribute('aria-pressed')).toBe(
        'false'
      )
    })

    it('lays the banner in the named corner', async () => {
      const user = userEvent.setup()

      await show({ banner: { corner: 'bottomRight', screen: null } })

      await user.click(cornerNamed('En haut à droite'))

      expect(bridge.setBannerCorner).toHaveBeenCalledWith('topRight')
    })
  })

  describe('the choice of the screen', () => {
    it('asks nothing while there is only one screen', async () => {
      await show({ screens: [LAPTOP] })

      expect(screen.queryByText('L’écran')).toBeNull()
    })

    it('asks nothing while the system has not answered', async () => {
      bridge.bannerScreens.mockImplementation(pending)

      render(await walkScreen({ banner: { corner: 'topLeft', screen: null } }))

      expect(screen.queryByText('L’écran')).toBeNull()
      expect(cornerNamed('En haut à gauche')).not.toBeNull()
    })

    it('says the size of each screen, and which one is the main one', async () => {
      await show({ screens: [LAPTOP, TELEVISION] })

      expect(screen.getByText('3840 × 2160')).not.toBeNull()
      expect(screen.getAllByText('principal')).toHaveLength(1)
    })

    it('lays the banner on the named screen', async () => {
      const user = userEvent.setup()

      await show({ screens: [LAPTOP, TELEVISION] })

      await user.click(chipNamed(2))

      expect(bridge.setBannerScreen).toHaveBeenCalledWith(TELEVISION.name)
    })

    it('shows the chosen screen as chosen', async () => {
      await show({
        screens: [LAPTOP, TELEVISION],
        banner: { corner: 'bottomRight', screen: TELEVISION.name }
      })

      expect(chipNamed(1).getAttribute('aria-pressed')).toBe('false')
      expect(chipNamed(2).getAttribute('aria-pressed')).toBe('true')
    })
  })
})
