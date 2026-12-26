import { i18n } from '@lingui/core'
import { plural, t } from '@lingui/core/macro'
import type { Character, Color, Gender } from '@/@types/roster'
import type { LampState } from '@/components/lamp'
import { IS_APPLE } from '@/constants/keyboard'
import { CLASS_LABELS, COLOR_LABELS } from '@/constants/roster'

export const characterState = (character: Character): LampState => {
  if (!character.online) {
    return 'offline'
  }

  return character.excluded ? 'excluded' : 'live'
}

const lampLine = (state: LampState) => {
  switch (state) {
    case 'offline': {
      return t`Déconnecté`
    }
    case 'excluded': {
      return t`Exclu des raccourcis`
    }
    case 'live': {
      return t`Connecté`
    }
    default: {
      return state satisfies never
    }
  }
}

const characterStateLine = (character: Character) => {
  return lampLine(characterState(character))
}

export const characterPresence = (character: Character): LampState => {
  return character.online ? 'live' : 'offline'
}

const SEPARATOR = ' · '

const prefixed = (prefix: string, line: string) => {
  return `${prefix}${SEPARATOR}${line}`
}

const classPrefixed = (character: Character, line: string) => {
  if (character.class === null) {
    return line
  }

  return prefixed(i18n._(CLASS_LABELS[character.class]), line)
}

type MissingPart = 'class' | 'gender'

const missingPart = (character: Character): MissingPart | null => {
  if (character.class === null) {
    return 'class'
  }

  if (character.gender === null) {
    return 'gender'
  }

  return null
}

const missingPartLine = (missing: MissingPart) => {
  return missing === 'class' ? t`Classe à choisir` : t`Sexe à choisir`
}

const missingPartLabel = (missing: MissingPart, nickname: string) => {
  return missing === 'class'
    ? t`Choisir la classe de ${nickname}`
    : t`Choisir le sexe de ${nickname}`
}

export const characterSubLine = (character: Character) => {
  const missing = missingPart(character)
  const state = characterStateLine(character)

  if (missing === null) {
    return classPrefixed(character, state)
  }

  return prefixed(missingPartLine(missing), state)
}

export const characterMarksLabel = (character: Character) => {
  const missing = missingPart(character)
  const { nickname } = character

  if (missing === null) {
    return t`Changer la classe, le sexe ou la couleur de ${nickname}`
  }

  return missingPartLabel(missing, nickname)
}

export const characterMarksTooltip = (character: Character) => {
  const missing = missingPart(character)

  if (missing === null) {
    return t`Modifier`
  }

  return missingPartLabel(missing, character.nickname)
}

export const cycleToggleLabel = (nickname: string) => {
  return t`${nickname} dans le défilement et l’AutoFocus`
}

export const cycleToggleTooltip = (character: Character) => {
  if (!character.online) {
    return t`Déconnecté, il ne défile pas`
  }

  return character.excluded
    ? t`Le réintégrer au défilement, au Déplacement rapide et à l’AutoFocus`
    : t`L’exclure du défilement, du Déplacement rapide et de l’AutoFocus`
}

export const characterRemoveLabel = (nickname: string) => {
  return t`Retirer ${nickname} du roster`
}

export const colorReadout = (color: Color | null, holder: string | null) => {
  if (color === null) {
    return t`Aucune couleur`
  }

  const label = i18n._(COLOR_LABELS[color])

  return holder === null ? label : prefixed(label, t`déjà pris par ${holder}`)
}

export const dialogNote = (paintPortraits: boolean) => {
  if (IS_APPLE) {
    return t`Sur votre Mac, la tête reste ici : le client garde son logo Dofus.`
  }

  if (!paintPortraits) {
    return t`La tête de classe est coupée dans les Paramètres : le client garde son logo Dofus.`
  }

  return null
}

export const characterPresenceSubLine = (character: Character) => {
  return classPrefixed(character, lampLine(characterPresence(character)))
}

const MISSING_GENDER_NAMED = 2

export const missingGenderLine = (nicknames: readonly string[]) => {
  if (nicknames.length === 0) {
    return null
  }

  const named = nicknames.slice(0, MISSING_GENDER_NAMED)
  const rest = nicknames.length - named.length
  const others = plural(rest, { one: '# autre', other: '# autres' })
  const parts = rest === 0 ? named : [...named, others]
  const names = new Intl.ListFormat(i18n.locale, {
    style: 'long',
    type: 'conjunction'
  }).format(parts)

  return nicknames.length === 1
    ? t`${names} n’a pas de sexe : il ne bougera pas.`
    : t`${names} n’ont pas de sexe : ils ne bougeront pas.`
}

export const genderGroupLabel = (gender: Gender) => {
  return gender === 'male'
    ? t`Hommes dans le défilement et l’AutoFocus`
    : t`Femmes dans le défilement et l’AutoFocus`
}

type GenderGroupHintParams = {
  readonly gender: Gender
  readonly isEmpty: boolean
  readonly isIncluded: boolean
}

export const genderGroupHint = ({
  gender,
  isEmpty,
  isIncluded
}: GenderGroupHintParams) => {
  if (isEmpty) {
    return gender === 'male'
      ? t`Aucun homme connecté`
      : t`Aucune femme connectée`
  }

  if (isIncluded) {
    return gender === 'male'
      ? t`Exclure tous les hommes`
      : t`Exclure toutes les femmes`
  }

  return gender === 'male'
    ? t`Réintégrer tous les hommes`
    : t`Réintégrer toutes les femmes`
}
