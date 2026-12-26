import { describe, expect, it } from 'vitest'
import type { PairingProblem, RelayFailure } from '@/@types/relay'
import type { ShortcutStatus } from '@/@types/shortcuts'
import type { UpdateStatus } from '@/@types/system'
import {
  type TonedLine,
  listeningLine,
  pairingProblemLine,
  relayFailureLine,
  shortcutStatusLine,
  updateLine
} from '@/helpers/wording'

type UpdateCase = {
  readonly update: UpdateStatus
  readonly line: string
}

const UPDATE_CASES = {
  checking: {
    update: { kind: 'checking' },
    line: 'Vérification en cours…'
  },
  upToDate: {
    update: { kind: 'upToDate' },
    line: 'Vous êtes à jour.'
  },
  available: {
    update: { kind: 'available', version: '1.4.0' },
    line: 'La version 1.4.0 est sortie. Elle se télécharge sur le site, et vos réglages restent.'
  },
  failed: {
    update: { kind: 'failed', detail: 'réseau injoignable' },
    line: 'La vérification a échoué : réseau injoignable'
  }
} as const satisfies Record<UpdateStatus['kind'], UpdateCase>

type PairingCase = {
  readonly problem: PairingProblem
  readonly line: string
}

const PAIRING_CASES = {
  tokenBlank: {
    problem: { kind: 'tokenBlank' },
    line: 'Collez d’abord le code que BotFather vous a envoyé.'
  },
  tokenRefused: {
    problem: { kind: 'tokenRefused', detail: 'HTTP 401' },
    line: 'Telegram ne reconnaît pas ce code. Recopiez-le en entier (HTTP 401).'
  },
  noChat: {
    problem: { kind: 'noChat' },
    line: 'Le code est bon. Il ne manque que l’étape 4, votre « salut » au robot.'
  },
  keychain: {
    problem: { kind: 'keychain', detail: 'accès refusé' },
    line: 'Le code n’a pas pu être enregistré, rien n’est gardé (accès refusé).'
  },
  network: {
    problem: { kind: 'network', detail: 'délai dépassé' },
    line: 'Telegram n’a pas répondu. Vérifiez votre connexion (délai dépassé).'
  }
} as const satisfies Record<PairingProblem['kind'], PairingCase>

type RelayFailureCase = {
  readonly failure: RelayFailure
  readonly line: string
}

const RELAY_FAILURE_CASES = {
  keychain: {
    failure: { reason: 'keychain', detail: 'accès refusé' },
    line: 'Multifus n’a pas retrouvé le code de votre robot (accès refusé). Retirez ce robot, puis refaites les cinq étapes.'
  },
  telegram: {
    failure: { reason: 'telegram', detail: 'HTTP 401' },
    line: 'Telegram a refusé la demande (HTTP 401).'
  },
  network: {
    failure: { reason: 'network', detail: 'délai dépassé' },
    line: 'Telegram n’a pas répondu. Vérifiez votre connexion (délai dépassé).'
  }
} as const satisfies Record<RelayFailure['reason'], RelayFailureCase>

type StatusCase = {
  readonly status: ShortcutStatus
  readonly answer: TonedLine | null
}

const STATUS_CASES = {
  registered: {
    status: { kind: 'registered' },
    answer: null
  },
  unbound: {
    status: { kind: 'unbound' },
    answer: { tone: 'calm', text: 'Sans touches, il ne se passera rien.' }
  },
  invalid: {
    status: { kind: 'invalid', detail: 'touche inconnue' },
    answer: {
      tone: 'bad',
      text: 'Ces touches ne peuvent pas servir de raccourci.'
    }
  },
  refused: {
    status: { kind: 'refused', detail: 'déjà prise' },
    answer: {
      tone: 'bad',
      text: 'Refusé : un autre logiciel utilise déjà ces touches.'
    }
  },
  duplicate: {
    status: { kind: 'duplicate', binding: { kind: 'action', action: 'next' } },
    answer: {
      tone: 'bad',
      text: 'Déjà pris par « Personnage suivant ».'
    }
  }
} as const satisfies Record<ShortcutStatus['kind'], StatusCase>

describe('updateLine', () => {
  it.each(Object.values(UPDATE_CASES))(
    'puts into words the update $update.kind',
    ({ update, line }) => {
      const written = updateLine(update)

      expect(written).toBe(line)
    }
  )
})

describe('pairingProblemLine', () => {
  it.each(Object.values(PAIRING_CASES))(
    'puts into words the pairing failure $problem.kind',
    ({ problem, line }) => {
      const written = pairingProblemLine(problem)

      expect(written).toBe(line)
    }
  )
})

describe('relayFailureLine', () => {
  it.each(Object.values(RELAY_FAILURE_CASES))(
    'puts into words the relay failure $failure.reason',
    ({ failure, line }) => {
      const written = relayFailureLine(failure)

      expect(written).toBe(line)
    }
  )
})

describe('shortcutStatusLine', () => {
  it.each(Object.values(STATUS_CASES))(
    'puts into words the status $status.kind, with the tone that goes with it',
    ({ status, answer }) => {
      const written = shortcutStatusLine(status)

      expect(written).toStrictEqual(answer)
    }
  )
})

describe('listeningLine', () => {
  it('says the listening is on when the system hears', () => {
    expect(listeningLine(true)).toBe('À l’écoute du jeu')
  })
})
