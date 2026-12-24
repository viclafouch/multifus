import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReleaseNotice } from '@/@types/system'

const bridge = {
  dismissReleaseNotice: vi.fn(),
  openAboutLink: vi.fn(),
  openReleaseNotes: vi.fn()
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { ReleaseNoticeBar } = await import('@/components/release-notice-bar')

const show = (notice: ReleaseNotice) => {
  render(<ReleaseNoticeBar notice={notice} run={() => {}} />)
}

const buttonNamed = (label: string) => {
  return screen.getByRole('button', { name: label })
}

const PUBLISHED = {
  kind: 'published',
  version: '0.3.0'
} as const satisfies ReleaseNotice

const ARRIVED = {
  kind: 'arrived',
  version: '0.3.0'
} as const satisfies ReleaseNotice

describe('the release notice', () => {
  it('leads to the download page of the version found, its notes, and to wait', async () => {
    const user = userEvent.setup()

    bridge.openAboutLink.mockResolvedValue(null)
    show(PUBLISHED)

    expect(screen.getByText('La version 0.3.0 est sortie')).not.toBeNull()

    await user.click(buttonNamed('Télécharger'))
    await user.click(buttonNamed('Plus tard'))

    expect(bridge.openAboutLink).toHaveBeenCalledWith('download')
    expect(bridge.dismissReleaseNotice).toHaveBeenCalledWith()
  })

  it('tells the version just installed and leads to its notes', async () => {
    const user = userEvent.setup()

    bridge.openReleaseNotes.mockResolvedValue(null)
    show(ARRIVED)

    expect(screen.getByText('Multifus est passé en 0.3.0')).not.toBeNull()
    expect(screen.queryByRole('button', { name: 'Télécharger' })).toBeNull()

    await user.click(buttonNamed('Voir le patch note'))
    await user.click(buttonNamed('J’ai compris'))

    expect(bridge.openReleaseNotes).toHaveBeenCalledWith()
    expect(bridge.dismissReleaseNotice).toHaveBeenCalledWith()
  })
})
