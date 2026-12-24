import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '@lingui/react'
import { IDLE_AFTER } from '@multifus/retro'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoopPlate } from '@/components/loop-plate'
import { PAGE_PROMISES } from '@/constants/wording'
import { SPEAKERS } from '@/lib/i18n'

const watchMotion = () => {
  return {
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {}
  }
}

const spyOnPlayback = () => {
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue()

  return vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
}

const show = () => {
  return render(
    <I18nProvider i18n={SPEAKERS.fr}>
      <LoopPlate loop="wheel" />
    </I18nProvider>
  )
}

const loopShown = () => {
  return screen.getByLabelText<HTMLVideoElement>(
    SPEAKERS.fr._(PAGE_PROMISES.wheel)
  )
}

describe('the loop plate', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', watchMotion)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('leaves the loop stopped while nobody starts it', () => {
    const play = spyOnPlayback()

    show()

    expect(play).not.toHaveBeenCalled()
  })

  it('says out loud what the loop shows', () => {
    spyOnPlayback()

    show()

    expect(loopShown()).toBeInstanceOf(HTMLVideoElement)
  })

  it('stays in the page on iOS rather than going full screen', () => {
    spyOnPlayback()

    show()

    const loop = loopShown()

    expect(loop.hasAttribute('playsinline')).toBe(true)
    expect(loop.muted).toBe(true)
  })

  it('offers the whole surface of the loop to the click, badge included', async () => {
    const user = userEvent.setup()
    const play = spyOnPlayback()

    show()

    const surface = screen.getByRole('button', { name: 'Lire' })

    expect(surface.innerHTML).toContain('<svg')

    await user.click(surface)

    expect(play).toHaveBeenCalledWith()
  })

  it('sends the curtain to sleep once the pointer stops moving', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    spyOnPlayback()

    show()

    await user.click(screen.getByRole('button', { name: 'Lire' }))
    vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockReturnValue(false)
    fireEvent.play(loopShown())

    const surface = screen.getByRole('button', { name: 'Pause' })

    act(() => {
      vi.advanceTimersByTime(IDLE_AFTER)
    })

    expect(surface.hasAttribute('data-idle')).toBe(true)

    await user.pointer({ target: surface, coords: { x: 1 } })

    expect(surface.hasAttribute('data-idle')).toBe(false)

    vi.useRealTimers()
  })

  it('leaves the curtain awake while the loop stays stopped', () => {
    vi.useFakeTimers()
    spyOnPlayback()

    show()

    const surface = screen.getByRole('button', { name: 'Lire' })

    act(() => {
      vi.advanceTimersByTime(IDLE_AFTER)
    })

    expect(surface.hasAttribute('data-idle')).toBe(false)

    vi.useRealTimers()
  })
})
