import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UpdateStatus } from '@/@types/system'

const bridge = {
  checkUpdate: vi.fn(),
  openAboutLink: vi.fn(),
  reset: vi.fn(),
  revealConfig: vi.fn()
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { AboutScreen } = await import('@/screens/about')

const CONFIG_PATH = '/Users/joueur/Library/multifus/config.json'

type ShowParams = {
  readonly update?: UpdateStatus
  readonly version?: string
  readonly system?: string
}

const show = ({
  update = { kind: 'upToDate' },
  version = '1.4.2',
  system = 'macOS 26.0.0 (arm64)'
}: ShowParams = {}) => {
  render(
    <AboutScreen
      version={version}
      system={system}
      config={{ path: CONFIG_PATH, problem: null }}
      update={update}
      run={() => {}}
    />
  )
}

const buttonNamed = (label: string) => {
  return screen.getByRole('button', { name: label })
}

describe('the About screen', () => {
  it('says the version, the system and where the settings are kept', () => {
    show({ version: '1.4.2', system: 'Windows 10.0.26100 (x64)' })

    expect(screen.getByText('1.4.2')).not.toBeNull()
    expect(screen.getByText('Windows 10.0.26100 (x64)')).not.toBeNull()
    expect(screen.getByText(CONFIG_PATH)).not.toBeNull()
  })

  it('opens the settings folder', async () => {
    const user = userEvent.setup()

    bridge.revealConfig.mockResolvedValue(null)
    show()

    await user.click(buttonNamed('Montrer le fichier des réglages'))

    expect(bridge.revealConfig).toHaveBeenCalledWith()
  })

  describe('the project', () => {
    it('leads to the source code and to the place where a bug is told', async () => {
      const user = userEvent.setup()

      bridge.openAboutLink.mockResolvedValue(null)
      show()

      await user.click(buttonNamed('Aller voir'))
      await user.click(buttonNamed('Aller le dire'))

      expect(bridge.openAboutLink).toHaveBeenCalledWith('source')
      expect(bridge.openAboutLink).toHaveBeenCalledWith('issues')
    })

    it('reads what Ankama tolerates and the legal notice on the site', async () => {
      const user = userEvent.setup()

      bridge.openAboutLink.mockResolvedValue(null)
      show()

      await user.click(buttonNamed('Lire les deux messages'))
      await user.click(buttonNamed('Lire les mentions'))

      expect(bridge.openAboutLink).toHaveBeenCalledWith('ankama')
      expect(bridge.openAboutLink).toHaveBeenCalledWith('legal')
    })
  })

  describe('the update', () => {
    it('goes and sees if there is one, on request', async () => {
      const user = userEvent.setup()

      show({ update: { kind: 'upToDate' } })

      await user.click(buttonNamed('Vérifier'))

      expect(bridge.checkUpdate).toHaveBeenCalledWith()
      expect(bridge.openAboutLink).not.toHaveBeenCalled()
    })

    it('says the check is going on', () => {
      show({ update: { kind: 'checking' } })

      expect(screen.getByText('Vérification en cours…')).not.toBeNull()
      expect(buttonNamed('Vérifier').getAttribute('aria-busy')).toBe('true')
    })

    it('leads to the download page of the version it found', async () => {
      const user = userEvent.setup()

      bridge.openAboutLink.mockResolvedValue(null)
      show({ update: { kind: 'available', version: '1.5.0' } })

      expect(
        screen.getByText(
          'La version 1.5.0 est sortie. Elle se télécharge sur le site, et vos réglages restent.'
        )
      ).not.toBeNull()

      await user.click(buttonNamed('Télécharger'))

      expect(bridge.openAboutLink).toHaveBeenCalledWith('download')
      expect(bridge.checkUpdate).not.toHaveBeenCalled()
    })
  })

  describe('resetting everything', () => {
    it('asks for a confirmation before touching anything', async () => {
      const user = userEvent.setup()

      show()

      await user.click(buttonNamed('Tout réinitialiser'))

      expect(screen.getByText('Tout remettre à neuf ?')).not.toBeNull()
      expect(
        screen.getByText(
          'Réglages, roster et raccourcis repartent d’origine. Vos personnages connectés reviendront dans la seconde, sans sexe ni classe.'
        )
      ).not.toBeNull()
      expect(bridge.reset).not.toHaveBeenCalled()
    })

    it('clears nothing when it is cancelled', async () => {
      const user = userEvent.setup()

      show()

      await user.click(buttonNamed('Tout réinitialiser'))
      await user.click(buttonNamed('Annuler'))

      await waitFor(() => {
        expect(screen.queryByText('Tout remettre à neuf ?')).toBeNull()
      })

      expect(bridge.reset).not.toHaveBeenCalled()
    })

    it('asks Rust to clear everything when it is confirmed', async () => {
      const user = userEvent.setup()

      show()

      await user.click(buttonNamed('Tout réinitialiser'))
      await user.click(buttonNamed('Réinitialiser'))

      expect(bridge.reset).toHaveBeenCalledWith()

      await waitFor(() => {
        expect(screen.queryByText('Tout remettre à neuf ?')).toBeNull()
      })
    })
  })
})
