import type { NotificationOutcome } from '@/@types/journal'
import type { NoticeCase, RelayFailure } from '@/@types/relay'
import { type Case, DETAIL, NICKNAME } from '@/helpers/journal-subjects.fixture'
import { NARROW_NO_BREAK_SPACE } from '@/test/doubles'

export const NOTIFICATION_CASES = {
  focused: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'private_message',
        outcome: { outcome: 'focused', focusMicros: 12_400 }
      },
      line: `Message privé pour Alpha : fenêtre ramenée au premier plan en 12${NARROW_NO_BREAK_SPACE}ms.`
    },
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: null,
        outcome: { outcome: 'focused', focusMicros: 340 }
      },
      line: `Notification pour Alpha : fenêtre ramenée au premier plan en 0,3${NARROW_NO_BREAK_SPACE}ms.`
    }
  ],
  kindDisabled: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'combat',
        outcome: { outcome: 'kindDisabled' }
      },
      line: 'Combat pour Alpha : ce type est désactivé, rien n’a été fait.'
    }
  ],
  kindUnknown: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: null,
        outcome: { outcome: 'kindUnknown' }
      },
      line: 'Notification pour Alpha : type non reconnu, rien n’a été fait.'
    }
  ],
  noWindow: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'trade',
        outcome: { outcome: 'noWindow' }
      },
      line: 'Échange pour Alpha : aucune fenêtre à ramener.'
    }
  ],
  excluded: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'combat',
        outcome: { outcome: 'excluded' }
      },
      line: 'Combat pour Alpha : personnage exclu, sa fenêtre reste où elle est.'
    }
  ],
  leftMinimized: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'challenge',
        outcome: { outcome: 'leftMinimized' }
      },
      line: 'Défi pour Alpha : fenêtre réduite, laissée où elle est.'
    }
  ],
  bodyUnread: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'group',
        outcome: { outcome: 'bodyUnread' }
      },
      line: 'Groupe pour Alpha : corps de la notification illisible, rien n’a été fait.'
    }
  ],
  focusFailed: [
    {
      event: {
        kind: 'notification',
        nickname: NICKNAME,
        notificationKind: 'perceptor',
        outcome: { outcome: 'focusFailed', detail: DETAIL }
      },
      line: `Percepteur pour Alpha : le système a refusé le passage au premier plan (${DETAIL}).`
    }
  ]
} as const satisfies Record<
  NotificationOutcome['outcome'],
  readonly Case<'notification'>[]
>

export const RELAY_FAILURE_CASES = {
  keychain: [
    {
      event: {
        kind: 'relayFailed',
        reason: { reason: 'keychain', detail: DETAIL }
      },
      line: `Messages privés : le trousseau du système a refusé le code du robot (${DETAIL}).`
    }
  ],
  telegram: [
    {
      event: {
        kind: 'relayFailed',
        reason: { reason: 'telegram', detail: DETAIL }
      },
      line: `Messages privés : Telegram a refusé la requête (${DETAIL}).`
    }
  ],
  network: [
    {
      event: {
        kind: 'relayFailed',
        reason: { reason: 'network', detail: DETAIL }
      },
      line: `Messages privés : Telegram n’a pas répondu (${DETAIL}).`
    }
  ]
} as const satisfies Record<
  RelayFailure['reason'],
  readonly Case<'relayFailed'>[]
>

export const NOTICE_CASES = {
  enabled: [
    {
      event: { kind: 'relayNoticeSent', case: 'enabled' },
      line: 'Avis envoyé : les messages privés partent sur le téléphone.'
    }
  ],
  disabled: [
    {
      event: { kind: 'relayNoticeSent', case: 'disabled' },
      line: 'Avis envoyé : les messages privés ne partent plus.'
    }
  ],
  disconnected: [
    {
      event: { kind: 'relayNoticeSent', case: 'disconnected' },
      line: 'Avis envoyé : un personnage relayé s’est déconnecté.'
    }
  ],
  both: [
    {
      event: { kind: 'relayNoticeSent', case: 'both' },
      line: 'Avis envoyé : une déconnexion, et plus personne de relayé connecté.'
    }
  ]
} as const satisfies Record<NoticeCase, readonly Case<'relayNoticeSent'>[]>
