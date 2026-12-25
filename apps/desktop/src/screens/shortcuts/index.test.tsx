import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@lingui/core'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Character } from '@/@types/roster'
import type {
  ShortcutAction,
  ShortcutBinding,
  ShortcutStatus
} from '@/@types/shortcuts'
import { SHORTCUT_ACTIONS } from '@/constants/shortcuts'
import { characterOf, keyCapsOf, pending, strike } from '@/test/doubles'

const bridge = {
  setShortcut: vi.fn(),
  setCharacterShortcut: vi.fn(),
  resetShortcuts: vi.fn(),
  suspendShortcuts: vi.fn(pending),
  resumeShortcuts: vi.fn(pending)
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { ShortcutsScreen } = await import('@/screens/shortcuts')

const ALL_ACTIONS = [
  'next',
  'previous',
  'main',
  'toggleExcluded',
  'walk',
  'maximizeAll',
  'wheel'
] as const satisfies readonly ShortcutAction[]

type ShortcutParams = {
  readonly accelerator?: string | null
  readonly status?: ShortcutStatus
  readonly isDefault?: boolean
}

const shortcut = (
  action: ShortcutAction,
  { accelerator = null, status, isDefault = true }: ShortcutParams = {}
): ShortcutBinding => {
  return {
    action,
    accelerator,
    status: status ?? {
      kind: accelerator === null ? 'unbound' : 'registered'
    },
    isDefault
  }
}

type ShowParams = {
  readonly shortcuts?: readonly ShortcutBinding[]
  readonly characters?: readonly Character[]
}

const show = ({ shortcuts = [], characters = [] }: ShowParams = {}) => {
  const { rerender } = render(
    <ShortcutsScreen
      shortcuts={shortcuts}
      characters={characters}
      run={() => {}}
    />
  )

  return (next: ShowParams) => {
    rerender(
      <ShortcutsScreen
        shortcuts={next.shortcuts ?? shortcuts}
        characters={next.characters ?? characters}
        run={() => {}}
      />
    )
  }
}

const fieldOf = (action: ShortcutAction) => {
  return screen.getByRole('button', {
    name: `Modifier le raccourci ${i18n._(SHORTCUT_ACTIONS[action].label)}`
  })
}

const fieldOfCharacter = (nickname: string) => {
  return screen.getByRole('button', {
    name: `Modifier le raccourci de ${nickname}`
  })
}

describe('the shortcuts screen, the eight actions', () => {
  const all = ALL_ACTIONS.map((action) => {
    return shortcut(action)
  })

  it('marks the only action that answers to a held key', () => {
    show({ shortcuts: all })

    expect(screen.getAllByText('au maintien')).toHaveLength(1)
  })

  it('closes the previous row when another one is opened', async () => {
    const user = userEvent.setup()

    show({ shortcuts: all })

    await user.click(fieldOf('next'))
    await user.click(fieldOf('walk'))

    expect(screen.getAllByText('Appuyez sur vos touches')).toHaveLength(1)
    expect(
      within(fieldOf('walk')).getByText('Appuyez sur vos touches')
    ).not.toBeNull()
  })

  it('sets the hit combination and closes the capture', async () => {
    const user = userEvent.setup()

    show({ shortcuts: all })

    await user.click(fieldOf('next'))
    await strike(fieldOf('next'), {
      code: 'KeyN',
      ctrlKey: true,
      shiftKey: true
    })

    expect(bridge.setShortcut).toHaveBeenCalledWith(
      'next',
      'Control+Shift+KeyN'
    )
    expect(screen.queryByText('Appuyez sur vos touches')).toBeNull()
  })

  it('draws the keys of each action', () => {
    show({
      shortcuts: [
        shortcut('next', { accelerator: 'Control+Right' }),
        shortcut('previous', { accelerator: 'Control+Left' })
      ]
    })

    expect(keyCapsOf(fieldOf('next'))).toStrictEqual(['Ctrl', '→'])
    expect(keyCapsOf(fieldOf('previous'))).toStrictEqual(['Ctrl', '←'])
  })
})

describe('the shortcuts screen, the undo', () => {
  const before = [shortcut('walk', { accelerator: 'Alt+KeyW' })]
  const after = [
    shortcut('walk', {
      accelerator: 'Control+Shift+KeyW',
      isDefault: false
    })
  ]

  const rebindWalk = async (shortcuts: readonly ShortcutBinding[]) => {
    const user = userEvent.setup()
    const answered = show({ shortcuts })

    await user.click(fieldOf('walk'))
    await strike(fieldOf('walk'), {
      code: 'KeyW',
      ctrlKey: true,
      shiftKey: true
    })
    answered({ shortcuts: after })

    return answered
  }

  it('offers to put the previous keys back, once the new one is set', async () => {
    await rebindWalk(before)

    const undo = screen.getByRole('button', {
      name: 'Remettre les touches d’avant pour Déplacement rapide'
    })

    expect(keyCapsOf(undo)).toStrictEqual(['Alt', 'W'])
  })

  it('puts the previous keys back, and offers nothing more', async () => {
    const answered = await rebindWalk(before)

    const user = userEvent.setup()

    await user.click(
      screen.getByRole('button', {
        name: 'Remettre les touches d’avant pour Déplacement rapide'
      })
    )

    expect(bridge.setShortcut).toHaveBeenLastCalledWith('walk', 'Alt+KeyW')

    answered({ shortcuts: before })

    expect(
      screen.queryByRole('button', {
        name: 'Remettre les touches d’avant pour Déplacement rapide'
      })
    ).toBeNull()
  })

  it('offers nothing while nothing has been changed', () => {
    show({ shortcuts: after })

    expect(
      screen.queryByRole('button', {
        name: 'Remettre les touches d’avant pour Déplacement rapide'
      })
    ).toBeNull()
  })

  it('offers to put no key back when there was none', async () => {
    await rebindWalk([shortcut('walk')])

    expect(
      screen.getByRole('button', {
        name: 'Remettre les touches d’avant pour Déplacement rapide'
      }).textContent
    ).toBe('Remettre : aucune touche')
  })
})

describe('the shortcuts screen, the original keys', () => {
  it('offers nothing while nothing has moved', () => {
    show({ shortcuts: [shortcut('walk'), shortcut('next')] })

    expect(
      screen.queryByRole('button', { name: 'Remettre les touches d’origine' })
    ).toBeNull()
  })

  it('offers to put everything back as soon as a key has moved', async () => {
    const user = userEvent.setup()

    show({
      shortcuts: [shortcut('walk'), shortcut('next', { isDefault: false })]
    })

    await user.click(
      screen.getByRole('button', { name: 'Remettre les touches d’origine' })
    )

    expect(bridge.resetShortcuts).toHaveBeenCalledWith()
  })

  it('forgets the undos when everything is put back to the original', async () => {
    const user = userEvent.setup()

    const answered = show({
      shortcuts: [shortcut('walk', { accelerator: 'Alt+KeyW' })]
    })

    await user.click(fieldOf('walk'))
    await strike(fieldOf('walk'), {
      code: 'KeyW',
      ctrlKey: true,
      shiftKey: true
    })
    answered({
      shortcuts: [
        shortcut('walk', {
          accelerator: 'Control+Shift+KeyW',
          isDefault: false
        })
      ]
    })

    await user.click(
      screen.getByRole('button', { name: 'Remettre les touches d’origine' })
    )

    expect(
      screen.queryByRole('button', {
        name: 'Remettre les touches d’avant pour Déplacement rapide'
      })
    ).toBeNull()
  })
})

describe('the shortcuts screen, one character one key', () => {
  const ALPHA = characterOf({ nickname: 'Alpha' })
  const BRAVO = characterOf({ nickname: 'Bravo', online: false })

  it('carries one row per character of the roster, online or not', () => {
    show({ characters: [ALPHA, BRAVO] })

    expect(screen.getByText('Un personnage, une touche')).not.toBeNull()
    expect(fieldOfCharacter('Alpha')).not.toBeNull()
    expect(fieldOfCharacter('Bravo')).not.toBeNull()
  })

  it('says where the characters come from when the roster is empty', () => {
    show({ characters: [] })

    expect(
      screen.getByText(
        'Entrez en jeu, et vos personnages se posent ici tout seuls.'
      )
    ).not.toBeNull()
  })

  it('gives no key to a character, and does not warn about it', () => {
    show({ characters: [ALPHA] })

    expect(keyCapsOf(fieldOfCharacter('Alpha'))).toStrictEqual([])
    expect(
      screen.queryByText('Sans touches, il ne se passera rien.')
    ).toBeNull()
  })

  it('sets the hit key on the character, and closes the capture', async () => {
    const user = userEvent.setup()

    show({ characters: [ALPHA] })

    await user.click(fieldOfCharacter('Alpha'))
    await strike(fieldOfCharacter('Alpha'), {
      code: 'F1',
      ctrlKey: true,
      shiftKey: true
    })

    expect(bridge.setCharacterShortcut).toHaveBeenCalledWith(
      'Alpha',
      'Control+Shift+F1'
    )
    expect(screen.queryByText('Appuyez sur vos touches')).toBeNull()
  })

  it('opens the capture only on the clicked row, actions included', async () => {
    const user = userEvent.setup()

    show({ shortcuts: [shortcut('next')], characters: [ALPHA] })

    await user.click(fieldOf('next'))
    await user.click(fieldOfCharacter('Alpha'))

    expect(screen.getAllByText('Appuyez sur vos touches')).toHaveLength(1)
    expect(
      within(fieldOfCharacter('Alpha')).getByText('Appuyez sur vos touches')
    ).not.toBeNull()
  })

  it('marks the main character with a star, and only it', () => {
    show({
      characters: [
        characterOf({ nickname: 'Alpha', main: true }),
        characterOf({ nickname: 'Bravo' })
      ]
    })

    expect(screen.getAllByText('Personnage principal')).toHaveLength(1)
  })

  it('names the character who already holds the same keys', () => {
    show({
      shortcuts: [
        shortcut('walk', {
          accelerator: 'F1',
          status: {
            kind: 'duplicate',
            binding: { kind: 'character', nickname: 'Alpha' }
          }
        })
      ],
      characters: [characterOf({ shortcut: 'F1' })]
    })

    expect(screen.getByRole('alert').textContent).toBe(
      'Déjà pris par « Alpha ».'
    )
  })
})
