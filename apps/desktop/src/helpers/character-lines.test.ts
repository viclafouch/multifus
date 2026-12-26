import { describe, expect, it } from 'vitest'
import type { Character } from '@/@types/roster'
import { IS_APPLE } from '@/constants/keyboard'
import {
  characterMarksLabel,
  characterMarksTooltip,
  characterPresenceSubLine,
  characterSubLine,
  cycleToggleTooltip,
  dialogNote,
  genderGroupHint,
  missingGenderLine
} from '@/helpers/character-lines'

const ONLINE_CHARACTER = {
  nickname: 'Alpha',
  gender: 'male',
  class: null,
  color: null,
  main: false,
  excluded: false,
  online: true,
  relayed: false,
  shortcut: null,
  shortcutStatus: { kind: 'unbound' }
} as const satisfies Character

const COMPLETE_CHARACTER = {
  ...ONLINE_CHARACTER,
  class: 'iop'
} as const satisfies Character

describe('characterSubLine', () => {
  it('asks for the class while none is chosen', () => {
    const line = characterSubLine(ONLINE_CHARACTER)

    expect(line).toBe(`Classe à choisir · Connecté`)
  })

  it('asks for the gender of a class chosen without it', () => {
    const character = {
      ...ONLINE_CHARACTER,
      class: 'iop',
      gender: null
    } as const

    const line = characterSubLine(character)

    expect(line).toBe(`Sexe à choisir · Connecté`)
  })

  it('says the class before the state once the portrait is complete', () => {
    const character = { ...ONLINE_CHARACTER, class: 'iop' } as const

    const line = characterSubLine(character)

    expect(line).toBe(`Iop · Connecté`)
  })
})

describe('characterMarksLabel', () => {
  it('invites to choose the gender when only the class is there', () => {
    const character = {
      ...ONLINE_CHARACTER,
      class: 'iop',
      gender: null
    } as const

    const label = characterMarksLabel(character)

    expect(label).toBe('Choisir le sexe de Alpha')
  })

  it('offers to change the portrait once it is complete', () => {
    const character = { ...ONLINE_CHARACTER, class: 'iop' } as const

    const label = characterMarksLabel(character)

    expect(label).toBe('Changer la classe, le sexe ou la couleur de Alpha')
  })
})

describe('characterMarksTooltip', () => {
  it('invites to choose the class while it is missing', () => {
    const tooltip = characterMarksTooltip(ONLINE_CHARACTER)

    expect(tooltip).toBe('Choisir la classe de Alpha')
  })
})

describe('cycleToggleTooltip', () => {
  it('offers to exclude a character who cycles', () => {
    const tooltip = cycleToggleTooltip(ONLINE_CHARACTER)

    expect(tooltip).toBe(
      'L’exclure du défilement, du Déplacement rapide et de l’AutoFocus'
    )
  })

  it('offers to bring back an excluded character', () => {
    const character = { ...ONLINE_CHARACTER, excluded: true }

    const tooltip = cycleToggleTooltip(character)

    expect(tooltip).toBe(
      'Le réintégrer au défilement, au Déplacement rapide et à l’AutoFocus'
    )
  })

  it('says why the switch of an offline one does not move', () => {
    const character = { ...ONLINE_CHARACTER, online: false }

    const tooltip = cycleToggleTooltip(character)

    expect(tooltip).toBe('Déconnecté, il ne défile pas')
  })
})

describe('characterPresenceSubLine', () => {
  it('keeps quiet about the exclusion of a character who is online and excluded', () => {
    const character = { ...ONLINE_CHARACTER, excluded: true }

    const line = characterPresenceSubLine(character)

    expect(line).toBe('Connecté')
  })
})

describe('missingGenderLine', () => {
  it('says nothing when nobody is missing', () => {
    expect(missingGenderLine([])).toBeNull()
  })

  it('names a single missing one in the singular', () => {
    const line = missingGenderLine(['Chafoin'])

    expect(line).toBe('Chafoin n’a pas de sexe : il ne bougera pas.')
  })

  it('names two missing ones without counting them', () => {
    const line = missingGenderLine(['Chafoin', 'Bilou'])

    expect(line).toBe(
      'Chafoin et Bilou n’ont pas de sexe : ils ne bougeront pas.'
    )
  })

  it('names the first two and counts the rest', () => {
    const line = missingGenderLine(['Chafoin', 'Bilou', 'Nabur', 'Elyandra'])

    expect(line).toBe(
      'Chafoin, Bilou et 2 autres n’ont pas de sexe : ils ne bougeront pas.'
    )
  })
})

describe('genderGroupHint', () => {
  it('offers to exclude a gender still in the cycle', () => {
    const hint = genderGroupHint({
      gender: 'male',
      isEmpty: false,
      isIncluded: true
    })

    expect(hint).toBe('Exclure tous les hommes')
  })

  it('offers to bring back a gender that is entirely excluded', () => {
    const hint = genderGroupHint({
      gender: 'female',
      isEmpty: false,
      isIncluded: false
    })

    expect(hint).toBe('Réintégrer toutes les femmes')
  })

  it('says a gender has nobody online', () => {
    const hint = genderGroupHint({
      gender: 'female',
      isEmpty: true,
      isIncluded: false
    })

    expect(hint).toBe('Aucune femme connectée')
  })
})

describe('the state in characterSubLine', () => {
  it('says the disconnection before the exclusion for an offline character', () => {
    const character = { ...COMPLETE_CHARACTER, excluded: true, online: false }

    const line = characterSubLine(character)

    expect(line).toBe('Iop · Déconnecté')
  })
})

describe('dialogNote', () => {
  it('says nothing while the head goes to the taskbar', () => {
    expect(IS_APPLE).toBe(false)
    expect(dialogNote(true)).toBeNull()
  })
})
