import { i18n } from '@lingui/core'
import { plural, t } from '@lingui/core/macro'
import type {
  JournalEvent,
  MaximizeAllOutcome,
  RosterChange,
  SettingChange,
  EventOf
} from '@/@types/journal'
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
import {
  characterShortcutLine,
  shortcutLine,
  trayLine,
  wheelLine
} from '@/helpers/journal-focus-lines'
import type { RunEventKind } from '@/helpers/journal-run-lines'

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
