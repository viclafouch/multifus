import { i18n } from '@lingui/core'
import { t } from '@lingui/core/macro'
import type { JournalEntry, JournalEvent, EventOf } from '@/@types/journal'
import type { BoundCombination } from '@/@types/shortcuts'
import type { Snapshot } from '@/@types/snapshot'
import type { Authorization } from '@/@types/system'
import {
  type JournalTone,
  DEAD_SHORTCUT_STATUSES,
  DETAILED_LINES,
  MAXIMIZE_ALL_TONES,
  PLAIN_LINES,
  WALK_IDLE_TONES,
  SHORTCUT_TONES,
  TONES,
  TRAY_TONES,
  WHEEL_TONES
} from '@/constants/journal'
import { actionLine } from '@/helpers/journal-action-lines'
import {
  runLine,
  shortcutsBoundLine,
  type RunEventKind
} from '@/helpers/journal-run-lines'
import { updateLine } from '@/helpers/wording'

export const journalStamp = (milliseconds: number) => {
  return new Date(milliseconds).toISOString()
}

export const journalTime = (milliseconds: number) => {
  return new Date(milliseconds).toLocaleTimeString(i18n.locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const journalMoment = (milliseconds: number) => {
  return new Date(milliseconds).toLocaleString(i18n.locale, {
    dateStyle: 'short',
    timeStyle: 'medium'
  })
}

const goodOr = (isGood: boolean, otherwise: JournalTone) => {
  return isGood ? 'good' : otherwise
}

export const journalTone = (event: JournalEvent): JournalTone => {
  if (event.kind === 'authorization') {
    return goodOr(event.granted, 'warning')
  }

  if (event.kind === 'authorizationRequested') {
    return event.failure === null ? goodOr(event.granted, 'neutral') : 'warning'
  }

  if (event.kind === 'check') {
    return goodOr(event.open, 'warning')
  }

  if (event.kind === 'notification') {
    return goodOr(event.outcome.outcome === 'focused', 'neutral')
  }

  if (event.kind === 'shortcut' || event.kind === 'characterShortcut') {
    return SHORTCUT_TONES[event.outcome.outcome]
  }

  if (event.kind === 'maximizeAll') {
    return MAXIMIZE_ALL_TONES[event.outcome.outcome]
  }

  if (event.kind === 'shortcutsBound') {
    const isDead = event.bindings.some((binding) => {
      return DEAD_SHORTCUT_STATUSES.has(binding.status.kind)
    })

    return isDead ? 'warning' : 'neutral'
  }

  if (event.kind === 'trayFocus') {
    return TRAY_TONES[event.outcome.outcome]
  }

  if (event.kind === 'walkIdle') {
    return WALK_IDLE_TONES[event.reason]
  }

  if (event.kind === 'wheelPicked') {
    return WHEEL_TONES[event.outcome.outcome]
  }

  return TONES[event.kind]
}

type DetailedEventKind = keyof typeof DETAILED_LINES
type PlainEventKind = keyof typeof PLAIN_LINES

type ComposedEventKind = Exclude<
  JournalEvent['kind'],
  DetailedEventKind | PlainEventKind
>

const RUN_KINDS = new Set<ComposedEventKind>([
  'authorization',
  'characterOffline',
  'check',
  'characterOnline',
  'configLoadFailed',
  'displayAwake',
  'noteLoadFailed',
  'notification',
  'panicked',
  'relayFailed',
  'relayNoticeSent',
  'relaySent',
  'shortcutsBound',
  'silentEar',
  'startAtLoginReconciled',
  'started',
  'updateAvailable'
] as const satisfies readonly RunEventKind[])

const matchIsRunEvent = (
  event: EventOf<ComposedEventKind>
): event is EventOf<RunEventKind> => {
  return RUN_KINDS.has(event.kind)
}

const matchIsDetailed = (
  event: JournalEvent
): event is Extract<JournalEvent, { readonly kind: DetailedEventKind }> => {
  return Object.hasOwn(DETAILED_LINES, event.kind)
}

const matchIsPlain = (
  event: JournalEvent
): event is Extract<JournalEvent, { readonly kind: PlainEventKind }> => {
  return Object.hasOwn(PLAIN_LINES, event.kind)
}

const boundCombinations = (snapshot: Snapshot): readonly BoundCombination[] => {
  const actions = snapshot.shortcuts.map(({ action, accelerator, status }) => {
    return { binding: { kind: 'action', action }, accelerator, status } as const
  })

  const characters = snapshot.characters
    .filter((character) => {
      return character.shortcut !== null
    })
    .map(({ nickname, shortcut, shortcutStatus }) => {
      return {
        binding: { kind: 'character', nickname },
        accelerator: shortcut,
        status: shortcutStatus
      } as const
    })

  return [...actions, ...characters]
}

const journalPeriod = (entries: readonly JournalEntry[]) => {
  const first = entries.at(0)
  const last = entries.at(-1)

  if (first === undefined || last === undefined) {
    return t`aucune entrée`
  }

  return `${journalMoment(first.at)} → ${journalMoment(last.at)}`
}

const authorizationWord = (granted: Authorization['granted']) => {
  if (granted === null) {
    return t`inconnue`
  }

  return granted ? t`accordée` : t`refusée`
}

export const journalTranscript = (snapshot: Snapshot) => {
  const { journal } = snapshot

  const lines = journal.map((entry) => {
    return `${journalTime(entry.at)}  ${journalLine(entry.event)}`
  })

  const { version, system } = snapshot
  const granted = authorizationWord(snapshot.authorization.granted)
  const listening = snapshot.authorization.listening ? t`active` : t`arrêtée`
  const active = t`actif`
  const autoFocus = snapshot.autoFocusEnabled ? active : t`suspendu`
  const minimized = snapshot.wakesMinimized ? active : t`inactif`
  const walk = snapshot.walk.enabled ? t`allumé` : t`éteint`
  const { path } = snapshot.config
  const update = updateLine(snapshot.update)
  const kept = journal.length
  const period = journalPeriod(journal)

  return [
    t`Multifus ${version} sur ${system}`,
    t`Autorisation : ${granted}, écoute ${listening}`,
    t`AutoFocus : ${autoFocus}, réveil des réduites ${minimized}`,
    t`Déplacement rapide : ${walk}`,
    shortcutsBoundLine(boundCombinations(snapshot)),
    t`Configuration : ${path}`,
    t`Mise à jour : ${update}`,
    t`Entrées en mémoire : ${kept}, ${period}`,
    t`Le fichier du journal sur le disque va plus loin en arrière que ces lignes.`,
    '',
    ...lines
  ].join('\n')
}

export const journalLine = (event: JournalEvent) => {
  if (matchIsDetailed(event)) {
    const subject = i18n._(DETAILED_LINES[event.kind])
    const { detail } = event

    return t`${subject} : ${detail}`
  }

  if (matchIsPlain(event)) {
    return i18n._(PLAIN_LINES[event.kind])
  }

  return matchIsRunEvent(event) ? runLine(event) : actionLine(event)
}
