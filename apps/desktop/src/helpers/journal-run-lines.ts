import { i18n } from '@lingui/core'
import { plural, t } from '@lingui/core/macro'
import type {
  JournalEvent,
  NotificationOutcome,
  EventOf
} from '@/@types/journal'
import type { NotificationKind } from '@/@types/notification'
import type { RelayFailure } from '@/@types/relay'
import type { BoundCombination } from '@/@types/shortcuts'
import { NOTICE_LINES, WORK_LABELS } from '@/constants/journal'
import { NOTIFICATION_LABELS } from '@/constants/notification'
import { focusDuration } from '@/helpers/format'
import { pageLabel } from '@/helpers/onboarding'
import { bindingLabel } from '@/helpers/wording'

export type RunEventKind =
  | 'authorization'
  | 'characterOffline'
  | 'check'
  | 'characterOnline'
  | 'configLoadFailed'
  | 'displayAwake'
  | 'noteLoadFailed'
  | 'notification'
  | 'panicked'
  | 'relayFailed'
  | 'relayNoticeSent'
  | 'relaySent'
  | 'shortcutsBound'
  | 'silentEar'
  | 'startAtLoginReconciled'
  | 'started'
  | 'updateAvailable'

const startedLine = ({
  version,
  system,
  launch
}: Extract<JournalEvent, { kind: 'started' }>) => {
  return launch === 'session'
    ? t`Multifus ${version} a démarré sur ${system}, au démarrage de la session.`
    : t`Multifus ${version} a démarré sur ${system}, lancé à la main.`
}

const configLoadFailedLine = ({
  detail,
  quarantined
}: Extract<JournalEvent, { kind: 'configLoadFailed' }>) => {
  if (quarantined === null) {
    return t`Configuration non chargée, Multifus est reparti sur ses réglages par défaut (${detail}). Rien n’a été déplacé.`
  }

  return t`Configuration non chargée, Multifus est reparti sur ses réglages par défaut (${detail}). Fichier mis de côté : ${quarantined}`
}

const noteLoadFailedLine = ({
  detail,
  setAside
}: Extract<JournalEvent, { kind: 'noteLoadFailed' }>) => {
  if (setAside === null) {
    return t`Note illisible et impossible à déplacer : elle ne sera pas écrasée, et rien de ce qui est écrit ne sera enregistré (${detail}).`
  }

  return t`Note illisible, les notes repartent vides (${detail}). Fichier mis de côté : ${setAside}`
}

const relayFailedLine = ({ reason, detail }: RelayFailure) => {
  switch (reason) {
    case 'keychain': {
      return t`Messages privés : le trousseau du système a refusé le code du robot (${detail}).`
    }
    case 'telegram': {
      return t`Messages privés : Telegram a refusé la requête (${detail}).`
    }
    case 'network': {
      return t`Messages privés : Telegram n’a pas répondu (${detail}).`
    }
    default: {
      return reason satisfies never
    }
  }
}

export const shortcutsBoundLine = (bindings: readonly BoundCombination[]) => {
  const bound = bindings
    .map((binding) => {
      return `${bindingLabel(binding.binding)} ${boundCombinationLabel(binding)}`
    })
    .join(' · ')

  return t`Raccourcis : ${bound}.`
}

const boundCombinationLabel = ({ accelerator, status }: BoundCombination) => {
  const combination = accelerator ?? t`aucune combinaison`

  switch (status.kind) {
    case 'registered': {
      return combination
    }
    case 'unbound': {
      return t`non attribué`
    }
    case 'invalid': {
      const { detail } = status

      return t`${combination} illisible (${detail})`
    }
    case 'duplicate': {
      const label = bindingLabel(status.binding)

      return t`${combination} en doublon avec ${label}, donc inerte`
    }
    case 'refused': {
      const { detail } = status

      return t`${combination} refusé (${detail})`
    }
    default: {
      return status satisfies never
    }
  }
}

type NotificationLineParams = {
  readonly nickname: string
  readonly notificationKind: NotificationKind | null
  readonly outcome: NotificationOutcome
}

const notificationLine = ({
  nickname,
  notificationKind,
  outcome
}: NotificationLineParams) => {
  const subject = notificationSubject(nickname, notificationKind)

  switch (outcome.outcome) {
    case 'focused': {
      const took = focusDuration(outcome.focusMicros)

      return t`${subject} : fenêtre ramenée au premier plan en ${took}.`
    }
    case 'kindDisabled': {
      return t`${subject} : ce type est désactivé, rien n’a été fait.`
    }
    case 'kindUnknown': {
      return t`${subject} : type non reconnu, rien n’a été fait.`
    }
    case 'noWindow': {
      return t`${subject} : aucune fenêtre à ramener.`
    }
    case 'excluded': {
      return t`${subject} : personnage exclu, sa fenêtre reste où elle est.`
    }
    case 'leftMinimized': {
      return t`${subject} : fenêtre réduite, laissée où elle est.`
    }
    case 'bodyUnread': {
      return t`${subject} : corps de la notification illisible, rien n’a été fait.`
    }
    case 'focusFailed': {
      const { detail } = outcome

      return t`${subject} : le système a refusé le passage au premier plan (${detail}).`
    }
    default: {
      return outcome satisfies never
    }
  }
}

const notificationSubject = (
  nickname: string,
  notificationKind: NotificationKind | null
) => {
  if (notificationKind === null) {
    return t`Notification pour ${nickname}`
  }

  const label = i18n._(NOTIFICATION_LABELS[notificationKind].label)

  return t`${label} pour ${nickname}`
}

const checkEventLine = ({
  step,
  open
}: Extract<JournalEvent, { kind: 'check' }>) => {
  const subject = pageLabel(step)

  return open
    ? t`${subject} : c’est en place.`
    : t`${subject} : ce n’est plus en place, le jeu ne vous appellera pas.`
}

export const runLine = (event: EventOf<RunEventKind>) => {
  switch (event.kind) {
    case 'started': {
      return startedLine(event)
    }
    case 'configLoadFailed': {
      return configLoadFailedLine(event)
    }
    case 'noteLoadFailed': {
      return noteLoadFailedLine(event)
    }
    case 'authorization': {
      return event.granted
        ? t`Autorisation accordée : les fenêtres sont lisibles.`
        : t`Autorisation refusée : les fenêtres ne peuvent pas être lues.`
    }
    case 'check': {
      return checkEventLine(event)
    }
    case 'silentEar': {
      const held = plural(event.minutes, {
        one: '# minute',
        other: '# minutes'
      })

      return t`AutoFocus allumé, Multifus écoute, et rien ne lui est parvenu depuis ${held}.`
    }
    case 'characterOnline': {
      const { nickname } = event

      return t`${nickname} est connecté.`
    }
    case 'characterOffline': {
      const { nickname } = event

      return t`${nickname} n’est plus connecté.`
    }
    case 'notification': {
      return notificationLine(event)
    }
    case 'shortcutsBound': {
      return shortcutsBoundLine(event.bindings)
    }
    case 'startAtLoginReconciled': {
      return event.enabled
        ? t`Démarrage avec la session actif, enregistrement réécrit.`
        : t`Démarrage avec la session inactif, aucun enregistrement.`
    }
    case 'updateAvailable': {
      const { version } = event

      return t`La version ${version} est disponible.`
    }
    case 'panicked': {
      const work = i18n._(WORK_LABELS[event.work])
      const { detail } = event

      return t`${work} a échoué brutalement, et a repris (${detail}).`
    }
    case 'relayFailed': {
      return relayFailedLine(event.reason)
    }
    case 'relaySent': {
      const { nickname } = event

      return t`${nickname} : message privé relayé sur le téléphone.`
    }
    case 'relayNoticeSent': {
      return i18n._(NOTICE_LINES[event.case])
    }
    case 'displayAwake': {
      return displayAwakeLine(event.held)
    }
    default: {
      return event satisfies never
    }
  }
}

const displayAwakeLine = (held: boolean) => {
  return held
    ? t`Écran tenu éveillé : il y a des messages privés à écouter.`
    : t`Écran relâché : plus aucun personnage relayé n’est connecté.`
}
