import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoopDialog } from '@/components/loop-dialog'

const CAPTION = 'Ce que la vidéo montre'

const ALREADY_PLAYED = 4.5

const show = (
  source: string | null,
  onOpenChange: (isOpen: boolean) => void = () => {},
  from: number | null = null
) => {
  render(
    <LoopDialog
      title="La roue des personnages"
      description="Ce que la vidéo raconte"
      caption={CAPTION}
      source={source}
      from={from}
      isOpen
      onOpenChange={onOpenChange}
    />
  )
}

describe('the dialog of a video', () => {
  it('sits above the page, never in the flow', () => {
    show('/faux.gif')

    expect([...screen.getByRole('dialog').classList]).toContain('fixed')
  })

  it('shows the video, and its title on top of it', () => {
    show('/faux.mp4')

    expect(screen.getByLabelText(CAPTION)).not.toBeNull()
    expect(
      screen.getByRole('heading', { name: 'La roue des personnages' })
    ).not.toBeNull()
  })

  it('carries on where the corner left it, running rather than waiting', () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue()

    show('/faux.mp4', () => {}, ALREADY_PLAYED)

    const video = screen.getByLabelText<HTMLVideoElement>(CAPTION)

    fireEvent.loadedMetadata(video)

    expect(video.currentTime).toBe(ALREADY_PLAYED)
    expect(play).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog').dataset.ready).toBe('')

    play.mockRestore()
  })

  it('plays on that button, which then offers to pause', async () => {
    const user = userEvent.setup()

    show('/faux.mp4')

    const video = screen.getByLabelText<HTMLVideoElement>(CAPTION)
    const play = vi.spyOn(video, 'play').mockResolvedValue()

    await user.click(screen.getByRole('button', { name: 'Lire la vidéo' }))

    expect(play).toHaveBeenCalledTimes(1)

    Object.defineProperty(video, 'paused', { value: false, configurable: true })
    fireEvent.play(video)

    expect(
      screen.getByRole('button', { name: 'Mettre la vidéo en pause' })
    ).not.toBeNull()
  })

  it('closes on the cross, the only button beside the play one', async () => {
    const user = userEvent.setup()

    const close = vi.fn<(isOpen: boolean) => void>()

    show('/faux.mp4', close)

    expect(screen.getAllByRole('button')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Fermer' }))

    expect(close.mock.calls[0]?.[0]).toBe(false)
  })

  it('holds the title back while the video says nothing of itself', () => {
    show('/faux.mp4')

    expect(screen.getByRole('dialog').dataset.ready).toBeUndefined()

    fireEvent.loadedMetadata(screen.getByLabelText(CAPTION))

    expect(screen.getByRole('dialog').dataset.ready).toBe('')
  })

  it('shows the title right away when no video is recorded', () => {
    show(null)

    expect(screen.getByRole('dialog').dataset.ready).toBe('')
  })

  it('shows the title anyway when the video breaks', () => {
    show('/faux.mp4')

    fireEvent.error(screen.getByLabelText(CAPTION))

    expect(screen.getByRole('dialog').dataset.ready).toBe('')
  })
})
