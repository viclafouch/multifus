import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@lingui/core'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Character, Portrait } from '@/@types/roster'
import { CLASS_PORTRAITS } from '@/constants/classes'
import { CLASS_LABELS, COLOR_LABELS } from '@/constants/roster'
import { colorHolders } from '@/helpers/colors'
import {
  APPLE_AGENT,
  WINDOWS_AGENT,
  characterOf,
  decorOf,
  speakFrench
} from '@/test/doubles'

const REOPEN = 'Rouvrir'

type OpenParams = {
  readonly character?: Character
  readonly paintPortraits?: boolean
  readonly agent?: string
  readonly roster?: readonly Character[]
}

const open = async ({
  character: subject = characterOf({ gender: null, class: null }),
  paintPortraits = true,
  agent = WINDOWS_AGENT,
  roster = []
}: OpenParams = {}) => {
  vi.resetModules()
  vi.stubGlobal('navigator', { userAgent: agent })

  await speakFrench()

  const { CharacterDialog } = await import('@/components/character-dialog')

  const handlers = {
    handleSetGender: vi.fn<(gender: Character['gender']) => void>(),
    handleSetClass: vi.fn<(characterClass: Character['class']) => void>(),
    handleSetColor: vi.fn<(color: Character['color']) => void>(),
    handleSetPortrait: vi.fn<(portrait: Portrait) => void>()
  }

  const Harness = () => {
    const [isOpen, setIsOpen] = React.useState(true)

    return (
      <>
        <button
          type="button"
          onClick={() => {
            setIsOpen(true)
          }}
        >
          {REOPEN}
        </button>
        <CharacterDialog
          character={subject}
          paintPortraits={paintPortraits}
          takenColors={colorHolders(roster)}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          onSetGender={handlers.handleSetGender}
          onSetClass={handlers.handleSetClass}
          onSetColor={handlers.handleSetColor}
          onSetPortrait={handlers.handleSetPortrait}
        />
      </>
    )
  }

  render(<Harness />)

  return handlers
}

const pickClass = async (label: string) => {
  const user = userEvent.setup()

  await user.click(
    screen.getByRole('button', {
      name: `Marquer Alpha comme ${label}`
    })
  )
}

const closed = async () => {
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).toBeNull()
  })
}

const portraitOf = (name: string) => {
  return within(screen.getByRole('button', { name }))
    .getByRole('presentation')
    .getAttribute('src')
}

const colorButton = (label: string) => {
  return screen.getByRole('button', {
    name: `Marquer Alpha en ${label}`
  })
}

const pickColor = async (label: string) => {
  const user = userEvent.setup()

  await user.click(colorButton(label))
}

const swatchOf = (button: HTMLElement) => {
  return decorOf('.swatch', button).at(0)
}

const readout = () => {
  const legend = screen.getByText('Couleur')

  return legend.nextElementSibling?.textContent ?? null
}

describe('the color, in the dialog', () => {
  it('offers the twelve colors and the removal of the color', async () => {
    await open()

    for (const label of Object.values(COLOR_LABELS).map((colour) => {
      return i18n._(colour)
    })) {
      expect(
        screen.getByRole('button', {
          name: `Marquer Alpha en ${label}`
        })
      ).not.toBeNull()
    }

    expect(
      screen.getByRole('button', {
        name: 'Retirer la couleur de Alpha'
      })
    ).not.toBeNull()
  })

  it('sets the chosen color', async () => {
    const handlers = await open()

    await pickColor('Turquoise')

    expect(handlers.handleSetColor).toHaveBeenCalledWith('turquoise')
  })

  it('removes the color already set', async () => {
    const user = userEvent.setup()

    const handlers = await open({
      character: characterOf({ color: 'turquoise' })
    })

    await user.click(
      screen.getByRole('button', {
        name: 'Retirer la couleur de Alpha'
      })
    )

    expect(handlers.handleSetColor).toHaveBeenCalledWith(null)
  })

  it('stays open, so the color is seen being set', async () => {
    await open()

    await pickColor('Rose')

    expect(screen.getByRole('dialog')).not.toBeNull()
  })

  it('marks the character color, and only it', async () => {
    await open({ character: characterOf({ color: 'pink' }) })

    expect(
      screen
        .getByRole('button', {
          name: `Marquer Alpha en Rose`
        })
        .getAttribute('aria-pressed')
    ).toBe('true')
    expect(
      screen
        .getByRole('button', {
          name: `Marquer Alpha en Bleu`
        })
        .getAttribute('aria-pressed')
    ).toBe('false')
  })

  it('marks the no color entry when the character has no color', async () => {
    await open()

    expect(
      screen
        .getByRole('button', {
          name: 'Retirer la couleur de Alpha'
        })
        .getAttribute('aria-pressed')
    ).toBe('true')
  })

  it('says who already wears a color, without refusing it', async () => {
    const user = userEvent.setup()

    const handlers = await open({
      roster: [characterOf({ nickname: 'Bravo', color: 'sky' })]
    })
    const taken = screen.getByRole('button', {
      name: 'Marquer Alpha en Ciel, déjà pris par Bravo'
    })

    await user.click(taken)

    expect(handlers.handleSetColor).toHaveBeenCalledWith('sky')
  })

  it('does not count itself as the thief of its own color', async () => {
    await open({
      character: characterOf({ nickname: 'Alpha', color: 'sky' }),
      roster: [characterOf({ nickname: 'Alpha', color: 'sky' })]
    })

    expect(
      screen.getByRole('button', {
        name: `Marquer Alpha en Ciel`
      })
    ).not.toBeNull()
    expect(readout()).toBe('Ciel')
  })
})

describe('the color, what the dialog says about it', () => {
  it('names the character color while nothing is hovered', async () => {
    await open({ character: characterOf({ color: 'turquoise' }) })

    expect(readout()).toBe('Turquoise')
  })

  it('says there is no color when there is none', async () => {
    await open()

    expect(readout()).toBe('Aucune couleur')
  })

  it('names the hovered color, then gives the floor back to the character one', async () => {
    const user = userEvent.setup()

    await open({ character: characterOf({ color: 'turquoise' }) })
    const sky = colorButton('Ciel')

    await user.hover(sky)

    expect(readout()).toBe('Ciel')

    await user.unhover(sky)

    expect(readout()).toBe('Turquoise')
  })

  it('names the color reached with the keyboard, without a mouse', async () => {
    await open({ character: characterOf({ color: 'turquoise' }) })
    const sky = colorButton('Ciel')

    fireEvent.focus(sky)

    expect(readout()).toBe('Ciel')

    fireEvent.blur(sky)

    expect(readout()).toBe('Turquoise')
  })

  it('says who already wears the hovered color', async () => {
    const user = userEvent.setup()

    await open({ roster: [characterOf({ nickname: 'Bravo', color: 'sky' })] })

    await user.hover(
      screen.getByRole('button', {
        name: 'Marquer Alpha en Ciel, déjà pris par Bravo'
      })
    )

    expect(readout()).toBe(`Ciel · déjà pris par Bravo`)
  })

  it('lights the character swatch, and only it', async () => {
    await open({ character: characterOf({ color: 'turquoise' }) })

    expect(swatchOf(colorButton('Turquoise'))?.hasAttribute('data-worn')).toBe(
      true
    )
    expect(swatchOf(colorButton('Ciel'))?.hasAttribute('data-worn')).toBe(false)
  })

  it('lights the removal when the character has no color', async () => {
    await open()
    const none = screen.getByRole('button', {
      name: 'Retirer la couleur de Alpha'
    })

    expect(swatchOf(none)?.hasAttribute('data-worn')).toBe(true)
  })

  it('marks the hovered swatch, and gives it back on leaving', async () => {
    const user = userEvent.setup()

    await open()
    const sky = colorButton('Ciel')

    expect(swatchOf(sky)?.hasAttribute('data-hovered')).toBe(false)

    await user.hover(sky)

    expect(swatchOf(sky)?.hasAttribute('data-hovered')).toBe(true)
    expect(swatchOf(colorButton('Rose'))?.hasAttribute('data-hovered')).toBe(
      false
    )

    await user.unhover(sky)

    expect(swatchOf(sky)?.hasAttribute('data-hovered')).toBe(false)
  })

  it('hollows the swatch another one already wears', async () => {
    await open({ roster: [characterOf({ nickname: 'Bravo', color: 'sky' })] })
    const taken = screen.getByRole('button', {
      name: 'Marquer Alpha en Ciel, déjà pris par Bravo'
    })

    expect(swatchOf(taken)?.hasAttribute('data-taken')).toBe(true)
    expect(swatchOf(colorButton('Rose'))?.hasAttribute('data-taken')).toBe(
      false
    )
  })

  it('carries the character rim at the top of the dialog', async () => {
    await open({ character: characterOf({ color: 'violet' }) })

    expect(decorOf('.stripe')[0]?.classList).toContain('tint-violet')
  })

  it('carries no rim for a character without a color', async () => {
    await open()

    expect(decorOf('.stripe')).toHaveLength(0)
  })

  it('says there is no color when hovering the removal', async () => {
    const user = userEvent.setup()

    await open({ character: characterOf({ color: 'turquoise' }) })

    await user.hover(
      screen.getByRole('button', {
        name: 'Retirer la couleur de Alpha'
      })
    )

    expect(readout()).toBe('Aucune couleur')
  })
})

describe('the class dialog, on opening', () => {
  it('offers the gender, the twelve classes and the removal of the class', async () => {
    await open()

    for (const label of Object.values(CLASS_LABELS).map((each) => {
      return i18n._(each)
    })) {
      expect(
        screen.getByRole('button', {
          name: `Marquer Alpha comme ${label}`
        })
      ).not.toBeNull()
    }

    expect(screen.getByRole('button', { name: 'Homme' })).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Femme' })).not.toBeNull()
    expect(
      screen.getByRole('button', {
        name: 'Retirer la classe de Alpha'
      })
    ).not.toBeNull()
  })

  it('carries the character nickname', async () => {
    await open()

    expect(within(screen.getByRole('dialog')).getByText('Alpha')).not.toBeNull()
  })
})

describe('the class dialog, when the gender is already known', () => {
  const known = characterOf({ gender: 'female', class: 'iop' })

  it('sets the class and leaves, without asking anything more', async () => {
    const handlers = await open({ character: known })

    await pickClass('Crâ')

    expect(handlers.handleSetClass).toHaveBeenCalledWith('cra')
    expect(handlers.handleSetPortrait).not.toHaveBeenCalled()

    await closed()
  })

  it('shows the current gender as chosen', async () => {
    await open({ character: known })

    expect(
      screen.getByRole('button', { name: 'Femme' }).getAttribute('aria-pressed')
    ).toBe('true')
    expect(
      screen.getByRole('button', { name: 'Homme' }).getAttribute('aria-pressed')
    ).toBe('false')
  })

  it('shows the current class as chosen', async () => {
    await open({ character: known })

    expect(
      screen
        .getByRole('button', {
          name: `Marquer Alpha comme Iop`
        })
        .getAttribute('aria-pressed')
    ).toBe('true')
  })

  it('draws the thumbnails in the character gender', async () => {
    await open({ character: known })

    expect(portraitOf(`Marquer Alpha comme Crâ`)).toBe(
      CLASS_PORTRAITS.cra.female
    )
  })

  it('changes the gender without closing, the class is still to be chosen', async () => {
    const user = userEvent.setup()

    const handlers = await open({ character: known })

    await user.click(screen.getByRole('button', { name: 'Homme' }))

    expect(handlers.handleSetGender).toHaveBeenCalledWith('male')
    expect(screen.getByRole('dialog')).not.toBeNull()
  })

  it('removes the gender when the character one is clicked again', async () => {
    const user = userEvent.setup()

    const handlers = await open({ character: known })

    await user.click(screen.getByRole('button', { name: 'Femme' }))

    expect(handlers.handleSetGender).toHaveBeenCalledWith(null)
  })
})

describe('the class dialog, when the gender is still missing', () => {
  it('asks male or female before setting the class', async () => {
    const handlers = await open()

    await pickClass('Iop')

    expect(handlers.handleSetClass).not.toHaveBeenCalled()
    expect(handlers.handleSetPortrait).not.toHaveBeenCalled()
    expect(screen.getByText('Iop : homme ou femme ?')).not.toBeNull()
  })

  it('shows both portraits of the asked class', async () => {
    await open()

    await pickClass('Iop')

    expect(portraitOf('Iop homme')).toBe(CLASS_PORTRAITS.iop.male)
    expect(portraitOf('Iop femme')).toBe(CLASS_PORTRAITS.iop.female)
  })

  it('sets the class and the gender in one move, and leaves', async () => {
    const user = userEvent.setup()

    const handlers = await open()

    await pickClass('Iop')
    await user.click(
      screen.getByRole('button', {
        name: 'Iop femme'
      })
    )

    expect(handlers.handleSetPortrait).toHaveBeenCalledWith({
      class: 'iop',
      gender: 'female'
    })
    expect(handlers.handleSetClass).not.toHaveBeenCalled()

    await closed()
  })

  it('puts the twelve classes out of sight while the question is asked', async () => {
    await open()

    await pickClass('Iop')

    expect(
      screen.queryByRole('button', {
        name: `Marquer Alpha comme Crâ`
      })
    ).toBeNull()
  })

  it('goes back to the classes without having set anything', async () => {
    const user = userEvent.setup()

    const handlers = await open()

    await pickClass('Iop')
    await user.click(screen.getByRole('button', { name: 'Changer de classe' }))

    expect(handlers.handleSetPortrait).not.toHaveBeenCalled()
    expect(handlers.handleSetClass).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', {
        name: `Marquer Alpha comme Crâ`
      })
    ).not.toBeNull()
  })

  it('draws the thumbnails as male, for lack of an answer', async () => {
    await open()

    expect(portraitOf(`Marquer Alpha comme Crâ`)).toBe(CLASS_PORTRAITS.cra.male)
  })

  it('removes the class without asking the gender', async () => {
    const user = userEvent.setup()

    const handlers = await open()

    await user.click(
      screen.getByRole('button', {
        name: 'Retirer la classe de Alpha'
      })
    )

    expect(handlers.handleSetClass).toHaveBeenCalledWith(null)

    await closed()
  })

  it('sets the gender alone, and leaves the dialog open for the class', async () => {
    const user = userEvent.setup()

    const handlers = await open()

    await user.click(screen.getByRole('button', { name: 'Homme' }))

    expect(handlers.handleSetGender).toHaveBeenCalledWith('male')
    expect(screen.getByRole('dialog')).not.toBeNull()
  })
})

describe('the class dialog, when it is closed without an answer', () => {
  it('leaves without setting anything', async () => {
    const user = userEvent.setup()

    const handlers = await open()

    await user.click(
      screen.getByRole('button', {
        name: 'Fermer sans rien changer'
      })
    )

    await closed()

    expect(handlers.handleSetClass).not.toHaveBeenCalled()
    expect(handlers.handleSetPortrait).not.toHaveBeenCalled()
    expect(handlers.handleSetGender).not.toHaveBeenCalled()
  })

  it('forgets the asked question, and reopens on the classes', async () => {
    const user = userEvent.setup()

    await open()

    await pickClass('Iop')
    await user.click(
      screen.getByRole('button', {
        name: 'Fermer sans rien changer'
      })
    )
    await closed()

    await user.click(screen.getByRole('button', { name: REOPEN }))

    expect(
      screen.getByRole('button', {
        name: `Marquer Alpha comme Crâ`
      })
    ).not.toBeNull()
    expect(screen.queryByText('Iop : homme ou femme ?')).toBeNull()
  })
})

describe('the class dialog, what it warns about', () => {
  it('says a Mac keeps the Dofus logo on the client', async () => {
    await open({ agent: APPLE_AGENT })

    expect(
      screen.getByText(
        'Sur votre Mac, la tête reste ici : le client garde son logo Dofus.'
      )
    ).not.toBeNull()
  })

  it('says on Windows that the class head is cut, when it is', async () => {
    await open({ agent: WINDOWS_AGENT, paintPortraits: false })

    expect(
      screen.getByText(
        'La tête de classe est coupée dans les Paramètres : le client garde son logo Dofus.'
      )
    ).not.toBeNull()
  })

  it('warns about nothing when the head will land fine', async () => {
    await open({ agent: WINDOWS_AGENT, paintPortraits: true })

    expect(
      screen.queryByText(
        'La tête de classe est coupée dans les Paramètres : le client garde son logo Dofus.'
      )
    ).toBeNull()
    expect(
      screen.queryByText(
        'Sur votre Mac, la tête reste ici : le client garde son logo Dofus.'
      )
    ).toBeNull()
  })
})
