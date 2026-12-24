import { beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@lingui/core'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ScreenName, Snapshot } from '@/@types/snapshot'
import type { ConfigProblem } from '@/@types/system'
import { ONBOARDING_ANCHOR } from '@/constants/onboarding'
import { MAP_NAMES, MAPS } from '@/constants/world'
import { loadMaps } from '@/lib/maps'
import { ignore } from '@/lib/utils'
import { characterOf, onboardingOf, pending, snapshotOf } from '@/test/doubles'

type TrayHandler = Parameters<typeof import('@/lib/multifus').onNavigate>[0]

const tray = {
  asked: null as TrayHandler | null
}

const bridge = {
  onSnapshot: vi.fn(),
  onNavigate: vi.fn(),
  snapshot: vi.fn(),
  bannerScreens: vi.fn(),
  wheelDisplay: vi.fn(),
  clients: vi.fn(pending),
  watchClients: vi.fn(pending),
  onClients: vi.fn(pending),
  dismissConfigProblem: vi.fn(pending),
  dismissCheckNotice: vi.fn(pending),
  revealJournal: vi.fn(pending),
  revealConfig: vi.fn(pending),
  revealQuarantinedConfig: vi.fn(pending),
  closeRuneTable: vi.fn(pending),
  windowPainted: vi.fn(pending)
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { App } = await import('@/app')

const open = async (snapshot: Snapshot) => {
  bridge.onSnapshot.mockResolvedValue(ignore)
  bridge.snapshot.mockResolvedValue(snapshot)
  bridge.bannerScreens.mockResolvedValue([])
  bridge.wheelDisplay.mockResolvedValue(null)
  bridge.onNavigate.mockImplementation(async (handle: TrayHandler) => {
    tray.asked = handle

    return ignore
  })

  const shown = render(<App />)

  expect(await screen.findByRole('heading', { level: 1 })).not.toBeNull()

  await loadMaps()

  return shown
}

const goBack = async () => {
  const user = userEvent.setup()

  const back = screen.queryByRole('button', { name: 'Retour' })

  if (back !== null) {
    await user.click(back)
  }
}

const navigateTo = async (name: ScreenName) => {
  const user = userEvent.setup()

  await goBack()
  await user.click(screen.getByRole('button', { name: mapName(name) }))
}

const mapName = (name: ScreenName) => {
  return i18n._(MAP_NAMES[name])
}

const currentMap = () => {
  return screen.getByRole('heading', { level: 1 }).textContent
}

type Arrival = {
  readonly name: ScreenName
  readonly mark: string
}

const ARRIVALS = [
  { name: 'shortcuts', mark: 'Changez de personnage sans lâcher la souris.' },
  { name: 'autoFocus', mark: 'Un combat, un échange, un message privé :' },
  { name: 'walk', mark: 'Un clic déplace le personnage devant vous' },
  {
    name: 'runeTable',
    mark: 'Les poids des runes par-dessus le jeu.'
  },
  {
    name: 'relay',
    mark: 'Un joueur vous écrit pendant que vous êtes ailleurs ?'
  },
  { name: 'settings', mark: 'Les réglages de Multifus :' },
  { name: 'about', mark: 'Mentions légales' }
] as const satisfies readonly Arrival[]

describe('the snapshot taken before the first scan', () => {
  it('stays hidden on the reading taken before the first scan, and shows once the scan is painted', async () => {
    const heard = { handle: ignore as (snapshot: Snapshot) => void }

    bridge.onSnapshot.mockImplementation(
      async (handle: (snapshot: Snapshot) => void) => {
        heard.handle = handle

        return ignore
      }
    )
    bridge.onNavigate.mockResolvedValue(ignore)
    bridge.snapshot.mockResolvedValue(
      snapshotOf({
        scanned: false,
        authorization: { granted: false, listening: false, limited: false }
      })
    )
    bridge.bannerScreens.mockResolvedValue([])
    bridge.wheelDisplay.mockResolvedValue(null)

    render(<App />)

    await waitFor(() => {
      expect(bridge.snapshot).toHaveBeenCalledWith()
    })

    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
    expect(screen.queryByText('Autorisation manquante')).toBeNull()
    expect(bridge.windowPainted).not.toHaveBeenCalled()

    act(() => {
      heard.handle(snapshotOf())
    })

    expect(await screen.findByRole('heading', { level: 1 })).not.toBeNull()

    await waitFor(() => {
      expect(bridge.windowPainted).toHaveBeenCalledWith()
    })
  })
})

describe('the authorization no scan has read yet', () => {
  const unread = snapshotOf({
    authorization: { granted: null, listening: false, limited: false }
  })

  it('raises no banner on the home screen', async () => {
    await open(unread)

    expect(screen.queryByText('Autorisation manquante')).toBeNull()
  })

  it('shows the characters rather than asking for the authorization', async () => {
    await open(unread)

    await navigateTo('characters')

    expect(screen.queryByText('Multifus attend votre autorisation')).toBeNull()
  })
})

describe('the Multifus window', () => {
  beforeEach(() => {
    tray.asked = null
  })

  it('opens nothing until Rust has spoken', () => {
    bridge.onSnapshot.mockImplementation(pending)
    bridge.onNavigate.mockImplementation(pending)
    bridge.snapshot.mockImplementation(pending)

    render(<App />)

    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  })

  it('opens on the home screen', async () => {
    await open(snapshotOf())

    expect(currentMap()).toBe('Multifus')
    expect(screen.getByText('0 connecté')).not.toBeNull()
  })

  it('opens only the onboarding while it is not done', async () => {
    const onboarding = onboardingOf({ done: false })

    bridge.onSnapshot.mockResolvedValue(ignore)
    bridge.onNavigate.mockResolvedValue(ignore)
    bridge.snapshot.mockResolvedValue(snapshotOf({ onboarding }))

    render(<App />)

    expect(
      await screen.findByText(
        `${onboarding.steps.length} petites étapes vous attendent`
      )
    ).not.toBeNull()
    expect(screen.queryByRole('heading', { name: 'Multifus' })).toBeNull()
  })

  it('leads to every map from home, and states the version', async () => {
    await open(snapshotOf({ version: '1.4.2' }))

    for (const name of MAPS) {
      expect(screen.getByRole('button', { name: mapName(name) })).not.toBeNull()
    }

    expect(screen.getByText('v1.4.2')).not.toBeNull()
  })

  it.each(ARRIVALS)(
    'leads to the map of $name, and its title says where you are',
    async ({ name, mark }) => {
      await open(snapshotOf())

      await navigateTo(name)

      expect(screen.getByText(mark, { exact: false })).not.toBeNull()
      expect(currentMap()).toBe(mapName(name))
    }
  )

  it('puts the reader on the title of the map you reach', async () => {
    await open(snapshotOf())

    await navigateTo('settings')

    expect(screen.getByRole('heading', { level: 1 }).matches(':focus')).toBe(
      true
    )

    await goBack()

    expect(screen.getByRole('heading', { level: 1 }).matches(':focus')).toBe(
      true
    )
  })

  it('closes the rune table preview on Escape, whatever screen is open', async () => {
    const user = userEvent.setup()

    await open(
      snapshotOf({
        runeTable: { ...snapshotOf().runeTable, previewing: true }
      })
    )

    await navigateTo('settings')
    await user.keyboard('{Escape}')

    expect(bridge.closeRuneTable).toHaveBeenCalledExactlyOnceWith()
  })

  it('leaves Escape alone while no preview is open', async () => {
    const user = userEvent.setup()

    await open(snapshotOf())

    await user.keyboard('{Escape}')

    expect(bridge.closeRuneTable).not.toHaveBeenCalled()
  })

  it('reopens on the screen left behind when Multifus reloads', async () => {
    const { unmount } = await open(snapshotOf())

    await navigateTo('settings')
    unmount()
    await open(snapshotOf())

    expect(currentMap()).toBe(mapName('settings'))
  })

  it('goes back home on Escape', async () => {
    const user = userEvent.setup()

    await open(snapshotOf())

    await navigateTo('settings')
    await user.keyboard('{Escape}')

    expect(currentMap()).toBe('Multifus')
  })

  describe('the home screen', () => {
    it('counts the online characters', async () => {
      await open(
        snapshotOf({
          characters: [
            characterOf({ nickname: 'Alpha', online: true }),
            characterOf({ nickname: 'Bravo', online: false }),
            characterOf({ nickname: 'Charlie', online: true })
          ]
        })
      )

      expect(screen.getByText('2 connectés')).not.toBeNull()
    })

    it('says it is listening to the game', async () => {
      await open(
        snapshotOf({
          authorization: { granted: true, listening: true, limited: false }
        })
      )

      expect(screen.getByText('À l’écoute du jeu')).not.toBeNull()
    })

    it('says when the listening has stopped', async () => {
      await open(
        snapshotOf({
          authorization: { granted: true, listening: false, limited: false }
        })
      )

      expect(screen.getByText('Écoute interrompue')).not.toBeNull()
    })

    it('says nothing about the listening when the authorization is missing', async () => {
      await open(
        snapshotOf({
          authorization: { granted: false, listening: false, limited: false }
        })
      )

      expect(screen.queryByText('Écoute interrompue')).toBeNull()
    })
  })

  describe('with an authorization limited to the game', () => {
    const limited = snapshotOf({
      authorization: { granted: true, listening: false, limited: true }
    })

    it('says on the home screen that Multifus does not hear the game', async () => {
      await open(limited)

      expect(screen.getByText('Multifus n’entend pas le jeu')).not.toBeNull()
      expect(screen.queryByText('Autorisation manquante')).toBeNull()
    })
  })

  describe('without the system authorization', () => {
    const denied = snapshotOf({
      authorization: { granted: false, listening: false, limited: false }
    })

    it('raises a banner on the home screen', async () => {
      await open(denied)

      expect(screen.getByText('Autorisation manquante')).not.toBeNull()
    })

    it('leaves the banner home, where nothing of the map hides behind it', async () => {
      await open(denied)

      await navigateTo('settings')

      expect(screen.queryByText('Autorisation manquante')).toBeNull()
      expect(screen.getByRole('button', { name: 'Retour' })).not.toBeNull()
    })

    it('leaves the banner out once the authorization is granted', async () => {
      await open(
        snapshotOf({
          authorization: { granted: true, listening: true, limited: false }
        })
      )

      expect(screen.queryByText('Autorisation manquante')).toBeNull()
    })

    it('asks for the authorization instead of the characters', async () => {
      await open(denied)

      await navigateTo('characters')

      expect(
        screen.getByText('Multifus attend votre autorisation')
      ).not.toBeNull()
      expect(screen.queryByText('Votre roster est vide')).toBeNull()
    })

    it('still lets the other screens be reached', async () => {
      await open(denied)

      await navigateTo('settings')

      expect(
        screen.getByText(
          'Les réglages de Multifus : son démarrage, et ce qu’il change sur vos clients Dofus.'
        )
      ).not.toBeNull()
    })
  })

  it('follows the tray without any panel being touched', async () => {
    await open(snapshotOf())

    act(() => {
      tray.asked?.('relay')
    })

    expect(
      screen.getByText(/Un joueur vous écrit pendant que vous êtes ailleurs/u)
    ).not.toBeNull()
    expect(currentMap()).toBe('Messages privés')
  })

  describe('the notice about the settings', () => {
    it('says nothing when the file is fine', async () => {
      await open(snapshotOf())

      expect(screen.queryByText('J’ai compris')).toBeNull()
    })

    it('says the settings could not be read', async () => {
      const problem: ConfigProblem = {
        kind: 'unreadable',
        detail: 'permission denied'
      }

      await open(snapshotOf({ config: { path: '/tmp/c.json', problem } }))

      expect(
        screen.getByText('Vos réglages n’ont pas pu être lus')
      ).not.toBeNull()
      expect(
        screen.queryByRole('button', { name: 'Montrer le fichier' })
      ).toBeNull()
    })

    it('shows where the set aside file was put', async () => {
      const user = userEvent.setup()

      const problem: ConfigProblem = {
        kind: 'malformed',
        detail: 'expected value',
        quarantined: '/tmp/multifus.json.bad'
      }

      await open(snapshotOf({ config: { path: '/tmp/c.json', problem } }))

      expect(
        screen.getByText('Vos réglages ont été mis de côté')
      ).not.toBeNull()
      expect(screen.getByText('/tmp/multifus.json.bad')).not.toBeNull()

      await user.click(
        screen.getByRole('button', { name: 'Montrer le fichier' })
      )

      expect(bridge.revealQuarantinedConfig).toHaveBeenCalledWith()
    })

    it('goes away when you say you understood', async () => {
      const user = userEvent.setup()

      const problem: ConfigProblem = { kind: 'notSaved', detail: 'disk full' }

      await open(snapshotOf({ config: { path: '/tmp/c.json', problem } }))

      await user.click(screen.getByRole('button', { name: 'J’ai compris' }))

      expect(bridge.dismissConfigProblem).toHaveBeenCalledWith()
    })

    it('stays above the screen you go to', async () => {
      const problem: ConfigProblem = { kind: 'notSaved', detail: 'disk full' }

      await open(snapshotOf({ config: { path: '/tmp/c.json', problem } }))

      await navigateTo('settings')

      expect(
        screen.getByText('Vos réglages n’ont pas été enregistrés')
      ).not.toBeNull()
    })
  })

  it('carries the journal at the bottom, whatever the screen', async () => {
    await open(snapshotOf())

    await navigateTo('settings')

    expect(screen.getByText('Journal')).not.toBeNull()
    expect(screen.getByText('0 entrée')).not.toBeNull()
  })
})

describe('the notice about a closed check', () => {
  it('says nothing when no read setting is closed', async () => {
    await open(snapshotOf())

    expect(screen.queryByText('L’AutoFocus ne peut pas marcher')).toBeNull()
  })

  it('says AutoFocus cannot work', async () => {
    await open(snapshotOf({ onboarding: onboardingOf({ hasNotice: true }) }))

    expect(screen.getByText('L’AutoFocus ne peut pas marcher')).not.toBeNull()
  })

  it('leads to the settings, and stays while nothing is fixed', async () => {
    const user = userEvent.setup()

    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')

    await open(snapshotOf({ onboarding: onboardingOf({ hasNotice: true }) }))

    await user.click(screen.getByRole('button', { name: 'Régler' }))

    expect(currentMap()).toBe('Paramètres')
    expect(bridge.dismissCheckNotice).not.toHaveBeenCalled()
    expect(screen.getByText('L’AutoFocus ne peut pas marcher')).not.toBeNull()
    expect(scrolled.mock.contexts).toStrictEqual([
      expect.objectContaining({ id: ONBOARDING_ANCHOR })
    ])
  })

  it('goes away when you say you understood', async () => {
    const user = userEvent.setup()

    await open(snapshotOf({ onboarding: onboardingOf({ hasNotice: true }) }))

    await user.click(screen.getByRole('button', { name: 'J’ai compris' }))

    expect(bridge.dismissCheckNotice).toHaveBeenCalledWith()
  })
})
