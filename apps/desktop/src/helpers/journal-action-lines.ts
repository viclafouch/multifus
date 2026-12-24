import { i18n } from '@lingui/core'
import { plural, t } from '@lingui/core/macro'
import type {
  CharacterShortcutOutcome,
  JournalEvent,
  MaximizeAllOutcome,
  RosterChange,
  SettingChange,
  ShortcutOutcome,
  TrayOutcome,
  WheelOutcome,
  EventOf
} from '@/@types/journal'
import type { ShortcutAction } from '@/@types/shortcuts'
import type { Surface } from '@/@types/system'
import {
  type DETAILED_LINES,
  GENDER_GROUP_LINES,
  type PLAIN_LINES,
  SURFACE_LABELS,
  WALK_FROM_LABELS,
  WALK_IDLE_LINES,
  RELAY_STOP_LINES
} from '@/constants/journal'
import { LANGUAGE_LABELS } from '@/constants/language'
import { NOTIFICATION_LABELS } from '@/constants/notification'
import { CLASS_LABELS, COLOR_LABELS } from '@/constants/roster'
import type { RunEventKind } from '@/helpers/journal-run-lines'
import { shortcutActionLabel } from '@/helpers/wording'

type ActionEventKind = Exclude<
  JournalEvent['kind'],
  keyof typeof DETAILED_LINES | keyof typeof PLAIN_LINES | RunEventKind
>

const authorizationRequestedLine = ({
  failure,
  granted
}: Extract<JournalEvent, { kind: 'authorizationRequested' }>) => {
  if (failure !== null) {
    return t`Autorisation demandée : le système n’a pas pu répondre (${failure}).`
  }

  return granted
    ? t`Autorisation demandée : accordée.`
    : t`Autorisation demandée : pas encore accordée, ce qui est normal dans la seconde qui suit.`
}

type MaximizeAllLineParams = {
  readonly from: Surface
  readonly outcome: MaximizeAllOutcome
}

const maximizeAllLine = ({ from, outcome }: MaximizeAllLineParams) => {
  const surface = i18n._(SURFACE_LABELS[from])

  switch (outcome.outcome) {
    case 'asked': {
      return plural(outcome.windows, {
        one: `Agrandir les fenêtres, depuis ${surface} : demandé à un client.`,
        other: `Agrandir les fenêtres, depuis ${surface} : demandé à # clients.`
      })
    }
    case 'nothingMoved': {
      return t`Agrandir les fenêtres, depuis ${surface} : aucun client n’a accepté.`
    }
    case 'noClient': {
      return t`Agrandir les fenêtres, depuis ${surface} : aucun client Dofus ouvert.`
    }
    case 'denied': {
      return t`Agrandir les fenêtres, depuis ${surface} : l’autorisation manque.`
    }
    case 'refused': {
      const { detail } = outcome

      return t`Agrandir les fenêtres, depuis ${surface} : lecture des fenêtres impossible (${detail}).`
    }
    default: {
      return outcome satisfies never
    }
  }
}

const genderAssignedLine = ({
  nickname,
  gender
}: Extract<RosterChange, { kind: 'genderAssigned' }>) => {
  if (gender === null) {
    return t`Sexe retiré à ${nickname}.`
  }

  return gender === 'male'
    ? t`${nickname} est assigné comme homme.`
    : t`${nickname} est assigné comme femme.`
}

const rosterLine = (change: RosterChange) => {
  switch (change.kind) {
    case 'excluded': {
      const { nickname } = change

      return t`${nickname} exclu.`
    }
    case 'included': {
      const { nickname } = change

      return t`${nickname} réintégré.`
    }
    case 'genderExcluded': {
      const lines = GENDER_GROUP_LINES[change.gender]

      return i18n._(change.excluded ? lines.excluded : lines.included)
    }
    case 'genderAssigned': {
      return genderAssignedLine(change)
    }
    case 'classAssigned': {
      const { nickname } = change

      if (change.class === null) {
        return t`Classe retirée à ${nickname}.`
      }

      const label = i18n._(CLASS_LABELS[change.class])

      return t`${nickname} est assigné comme ${label}.`
    }
    case 'colorAssigned': {
      const { nickname, color } = change

      if (color === null) {
        return t`Couleur retirée à ${nickname}.`
      }

      const label = i18n._(COLOR_LABELS[color])

      return t`${nickname} est marqué en ${label}.`
    }
    case 'reordered': {
      if (change.order.length === 0) {
        return t`Ordre du défilement modifié, roster vide.`
      }

      const order = change.order.join(', ')

      return t`Ordre du défilement : ${order}.`
    }
    case 'main': {
      const { nickname } = change

      return change.main
        ? t`${nickname} devient votre personnage principal.`
        : t`${nickname} n’est plus votre personnage principal.`
    }
    case 'removed': {
      const { nickname } = change

      return t`${nickname} retiré du roster.`
    }
    case 'relayed': {
      const { nickname } = change

      return change.relayed
        ? t`${nickname} est relayé.`
        : t`${nickname} n’est plus relayé.`
    }
    default: {
      return change satisfies never
    }
  }
}

type AutoFocusChange = Extract<
  SettingChange,
  { kind: 'autoFocusEnabled' | 'autoFocusKind' | 'wakesMinimized' }
>

const autoFocusLine = (change: AutoFocusChange) => {
  switch (change.kind) {
    case 'autoFocusEnabled': {
      const surface = i18n._(SURFACE_LABELS[change.from])

      return change.enabled
        ? t`AutoFocus activé depuis ${surface}.`
        : t`AutoFocus désactivé depuis ${surface}.`
    }
    case 'autoFocusKind': {
      const label = i18n._(NOTIFICATION_LABELS[change.notificationKind].label)

      return change.enabled
        ? t`AutoFocus, type ${label} activé.`
        : t`AutoFocus, type ${label} désactivé.`
    }
    case 'wakesMinimized': {
      const surface = i18n._(SURFACE_LABELS[change.from])

      return change.wakes
        ? t`Réveil des fenêtres réduites activé depuis ${surface}.`
        : t`Réveil des fenêtres réduites désactivé depuis ${surface}.`
    }
    default: {
      return change satisfies never
    }
  }
}

const settingLine = (change: SettingChange) => {
  switch (change.kind) {
    case 'autoFocusEnabled':
    case 'autoFocusKind':
    case 'wakesMinimized': {
      return autoFocusLine(change)
    }
    case 'maximizeOnLaunch': {
      return change.maximize
        ? t`Agrandissement des fenêtres au lancement activé.`
        : t`Agrandissement des fenêtres au lancement désactivé.`
    }
    case 'shortTitles': {
      return change.short
        ? t`Pseudo seul dans le titre des fenêtres activé.`
        : t`Pseudo seul dans le titre des fenêtres désactivé.`
    }
    case 'paintPortraits': {
      return change.paint
        ? t`Tête de classe dans la barre des tâches activée.`
        : t`Tête de classe dans la barre des tâches désactivée.`
    }
    case 'ungroupTaskbar': {
      return change.ungroup
        ? t`Un bouton par personnage dans la barre des tâches activé.`
        : t`Un bouton par personnage dans la barre des tâches désactivé.`
    }
    case 'relayBody': {
      return change.sendBody
        ? t`Envoi du texte des messages privés activé.`
        : t`Envoi du texte des messages privés désactivé.`
    }
    case 'shareStats': {
      return change.share
        ? t`Partage des statistiques d’usage activé.`
        : t`Partage des statistiques d’usage désactivé.`
    }
    case 'language': {
      const label = LANGUAGE_LABELS[change.language]

      return t`Langue de Multifus : ${label}.`
    }
    default: {
      return change satisfies never
    }
  }
}

type ShortcutLineParams = {
  readonly action: ShortcutAction
  readonly outcome: ShortcutOutcome
}

const shortcutLine = ({ action, outcome }: ShortcutLineParams) => {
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

const wheelLine = (outcome: WheelOutcome) => {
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

const characterShortcutLine = ({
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

const trayLine = ({ nickname, outcome }: TrayLineParams) => {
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

export const actionLine = (event: EventOf<ActionEventKind>) => {
  switch (event.kind) {
    case 'authorizationRequested': {
      return authorizationRequestedLine(event)
    }
    case 'roster': {
      return rosterLine(event.change)
    }
    case 'setting': {
      return settingLine(event.change)
    }
    case 'shortcut': {
      return shortcutLine(event)
    }
    case 'characterShortcut': {
      return characterShortcutLine(event)
    }
    case 'maximizeAll': {
      return maximizeAllLine(event)
    }
    case 'trayFocus': {
      return trayLine(event)
    }
    case 'relayEnabled': {
      const surface = i18n._(SURFACE_LABELS[event.surface])

      return t`Envoi des messages privés activé depuis ${surface}.`
    }
    case 'relayDisabled': {
      return i18n._(RELAY_STOP_LINES[event.reason])
    }
    case 'walkEnabled': {
      const from = i18n._(WALK_FROM_LABELS[event.from])

      return event.enabled
        ? t`Déplacement rapide allumé depuis ${from}.`
        : t`Déplacement rapide éteint depuis ${from}.`
    }
    case 'walkIdle': {
      return i18n._(WALK_IDLE_LINES[event.reason])
    }
    case 'wheelPicked': {
      return wheelLine(event.outcome)
    }
    default: {
      return event satisfies never
    }
  }
}
