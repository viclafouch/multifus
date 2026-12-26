import { t } from '@lingui/core/macro'
import type {
  CharacterShortcutOutcome,
  ShortcutOutcome,
  TrayOutcome,
  WheelOutcome
} from '@/@types/journal'
import type { ShortcutAction } from '@/@types/shortcuts'
import { shortcutActionLabel } from '@/helpers/wording'

type ShortcutLineParams = {
  readonly action: ShortcutAction
  readonly outcome: ShortcutOutcome
}

export const shortcutLine = ({ action, outcome }: ShortcutLineParams) => {
  const label = shortcutActionLabel(action)

  switch (outcome.outcome) {
    case 'focused': {
      const { nickname } = outcome

      return t`${label} : ${nickname} au premier plan.`
    }
    case 'excluded': {
      const { nickname } = outcome

      return t`${label} : ${nickname} exclu.`
    }
    case 'included': {
      const { nickname } = outcome

      return t`${label} : ${nickname} réintégré.`
    }
    case 'outsideGame': {
      return t`${label} : ignoré, aucune fenêtre Dofus au premier plan.`
    }
    case 'notInRoster': {
      const { nickname } = outcome

      return t`${label} : ${nickname} n’est pas encore dans le roster.`
    }
    case 'nobodyInCycle': {
      return t`${label} : personne dans le défilement.`
    }
    case 'noMain': {
      return t`${label} : vous n’en avez pas encore choisi un.`
    }
    case 'alreadyThere': {
      const { nickname } = outcome

      return t`${label} : vous êtes déjà sur ${nickname}.`
    }
    case 'noWindow': {
      const { nickname } = outcome

      return t`${label} : la fenêtre de ${nickname} a disparu.`
    }
    case 'focusFailed': {
      const { nickname, detail } = outcome

      return t`${label} : le système a refusé de ramener ${nickname} au premier plan (${detail}).`
    }
    case 'foregroundUnknown': {
      const { detail } = outcome

      return t`${label} : impossible de savoir quelle fenêtre est au premier plan (${detail}).`
    }
    default: {
      return outcome satisfies never
    }
  }
}

export const wheelLine = (outcome: WheelOutcome) => {
  switch (outcome.outcome) {
    case 'focused': {
      const { nickname } = outcome

      return t`La roue a ramené ${nickname} devant.`
    }
    case 'noWindow': {
      const { nickname } = outcome

      return t`La roue : la fenêtre de ${nickname} a disparu.`
    }
    case 'focusFailed': {
      const { nickname, detail } = outcome

      return t`La roue : le système a refusé de ramener ${nickname} devant (${detail}).`
    }
    default: {
      return outcome satisfies never
    }
  }
}

type CharacterShortcutLineParams = {
  readonly nickname: string
  readonly outcome: CharacterShortcutOutcome
}

export const characterShortcutLine = ({
  nickname,
  outcome
}: CharacterShortcutLineParams) => {
  switch (outcome.outcome) {
    case 'focused': {
      return t`Raccourci de ${nickname} : sa fenêtre passe au premier plan.`
    }
    case 'alreadyThere': {
      return t`Raccourci de ${nickname} : vous y êtes déjà.`
    }
    case 'notInRoster': {
      return t`Raccourci de ${nickname} : il n’est plus dans le roster.`
    }
    case 'noWindow': {
      return t`Raccourci de ${nickname} : sa fenêtre a disparu.`
    }
    case 'outsideGame': {
      return t`Raccourci de ${nickname} : ignoré, aucune fenêtre Dofus au premier plan.`
    }
    case 'focusFailed': {
      const { detail } = outcome

      return t`Raccourci de ${nickname} : le système a refusé de le ramener au premier plan (${detail}).`
    }
    case 'foregroundUnknown': {
      const { detail } = outcome

      return t`Raccourci de ${nickname} : impossible de savoir quelle fenêtre est au premier plan (${detail}).`
    }
    default: {
      return outcome satisfies never
    }
  }
}

type TrayLineParams = {
  readonly nickname: string
  readonly outcome: TrayOutcome
}

export const trayLine = ({ nickname, outcome }: TrayLineParams) => {
  switch (outcome.outcome) {
    case 'focused': {
      return t`Barre système : ${nickname} au premier plan.`
    }
    case 'noWindow': {
      return t`Barre système : la fenêtre de ${nickname} a disparu.`
    }
    case 'focusFailed': {
      const { detail } = outcome

      return t`Barre système : le système a refusé de ramener ${nickname} au premier plan (${detail}).`
    }
    default: {
      return outcome satisfies never
    }
  }
}
