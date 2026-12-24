import { describe, expect, it } from 'vitest'
import type { EventOf } from '@/@types/journal'
import type { ShortcutBinding, ShortcutStatus } from '@/@types/shortcuts'
import type { Snapshot } from '@/@types/snapshot'
import {
  journalLine,
  journalTime,
  journalTone,
  journalTranscript
} from '@/helpers/journal'
import { JOURNAL_CASES } from '@/helpers/journal-cases.fixture'
import {
  DETAIL,
  NICKNAME,
  BINDINGS,
  BINDINGS_LINE
} from '@/helpers/journal-subjects.fixture'

const SHORTCUTS = [
  {
    action: 'next',
    accelerator: 'Control+Shift+ArrowRight',
    status: { kind: 'registered' },
    isDefault: true
  },
  {
    action: 'previous',
    accelerator: null,
    status: { kind: 'unbound' },
    isDefault: false
  },
  {
    action: 'toggleExcluded',
    accelerator: 'Control+Shift+KeyS',
    status: { kind: 'refused', detail: 'déjà prise' },
    isDefault: false
  },
  {
    action: 'walk',
    accelerator: 'Control+Shift+KeyX',
    status: { kind: 'invalid', detail: 'touche inconnue' },
    isDefault: false
  }
] as const satisfies readonly ShortcutBinding[]

const QUIET_STATUSES = new Set<ShortcutStatus['kind']>([
  'registered',
  'unbound'
])

const NOTIFIED = {
  kind: 'notification',
  nickname: NICKNAME,
  notificationKind: 'private_message'
} as const satisfies Omit<EventOf<'notification'>, 'outcome'>

const FIRED = {
  kind: 'shortcut',
  action: 'next'
} as const satisfies Omit<EventOf<'shortcut'>, 'outcome'>

const CLICKED = {
  kind: 'trayFocus',
  nickname: NICKNAME
} as const satisfies Omit<EventOf<'trayFocus'>, 'outcome'>

const MORNING = Date.parse('2026-01-15T09:05:03Z')
const MIDNIGHT = Date.parse('2026-01-15T00:00:00Z')
const NOON = Date.parse('2026-01-15T12:30:00Z')

const SNAPSHOT = {
  scanned: true,
  version: '0.1.0',
  system: 'macOS 26.0 (arm64)',
  language: 'fr',
  keyboard: {},
  characters: [
    {
      nickname: NICKNAME,
      gender: 'male',
      class: null,
      color: null,
      main: false,
      excluded: false,
      online: true,
      relayed: false,
      shortcut: 'Control+Shift+KeyP',
      shortcutStatus: { kind: 'registered' }
    }
  ],
  shortcuts: SHORTCUTS,
  autoFocus: [],
  autoFocusEnabled: true,
  wakesMinimized: true,
  startAtLogin: false,
  maximizeOnLaunch: false,
  shortTitles: false,
  paintPortraits: true,
  ungroupTaskbar: false,
  taskbarCombines: true,
  shareStats: true,
  authorization: { granted: true, listening: true, limited: false },
  onboarding: { done: true, steps: [], hasNotice: false },
  config: { path: '/tmp/multifus/config.json', problem: null },
  update: { kind: 'upToDate' },
  releaseNotice: null,
  relay: {
    paired: false,
    sendBody: false,
    active: false,
    ready: false,
    screenSaver: { kind: 'never' },
    pairing: { kind: 'idle' },
    switch: { kind: 'idle' },
    test: { kind: 'idle' }
  },
  walk: {
    enabled: false,
    banner: { corner: 'bottomRight', screen: null }
  },
  wheel: {
    diameter: 400,
    smallest: 280,
    widest: 720,
    step: 20,
    deadZone: 0.32,
    demo: []
  },
  runeTable: {
    width: 420,
    narrowest: 320,
    widest: 560,
    step: 20,
    transparency: 0,
    clearest: 100,
    veilStep: 5,
    everywhere: false,
    previewing: false
  },
  loopsSeen: {
    wheel: true,
    walk: true,
    runeTable: true,
    autoFocus: true,
    relay: true
  },
  journal: [
    { id: 1, at: MORNING, event: { kind: 'listening' } },
    { id: 2, at: NOON, event: { kind: 'characterOnline', nickname: NICKNAME } }
  ]
} as const satisfies Snapshot

describe('journalLine', () => {
  it.each(Object.values(JOURNAL_CASES).flat())(
    '$event.kind reads as « $line »',
    ({ event, line }) => {
      const written = journalLine(event)

      expect(written).toBe(line)
    }
  )
})

describe('journalTone', () => {
  it('greets a granted authorization', () => {
    const tone = journalTone({ kind: 'authorization', granted: true })

    expect(tone).toBe('good')
  })

  it('warns on a refused authorization', () => {
    const tone = journalTone({ kind: 'authorization', granted: false })

    expect(tone).toBe('warning')
  })

  it('greets an authorization request that went through', () => {
    const event = {
      kind: 'authorizationRequested',
      granted: true,
      failure: null
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('good')
  })

  it('does not count as a fault a refusal in the second that follows', () => {
    const event = {
      kind: 'authorizationRequested',
      granted: false,
      failure: null
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('neutral')
  })

  it('warns when the system could not answer the request', () => {
    const event = {
      kind: 'authorizationRequested',
      granted: false,
      failure: DETAIL
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('warning')
  })

  it('greets a notification that brought a window back', () => {
    const event = {
      ...NOTIFIED,
      outcome: { outcome: 'focused', focusMicros: 12_400 }
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('good')
  })

  it('stays neutral on a notification that did nothing', () => {
    const event = {
      ...NOTIFIED,
      outcome: { outcome: 'kindDisabled' }
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('neutral')
  })

  it('greets a shortcut that brought a window back', () => {
    const event = {
      ...FIRED,
      outcome: { outcome: 'focused', nickname: NICKNAME }
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('good')
  })

  it('stays neutral on a shortcut hit outside the game', () => {
    const event = { ...FIRED, outcome: { outcome: 'outsideGame' } } as const

    const tone = journalTone(event)

    expect(tone).toBe('neutral')
  })

  it('warns on a shortcut whose focus was refused', () => {
    const event = {
      ...FIRED,
      outcome: { outcome: 'focusFailed', nickname: NICKNAME, detail: DETAIL }
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('warning')
  })

  it('greets a tray click that went through', () => {
    const event = { ...CLICKED, outcome: { outcome: 'focused' } } as const

    const tone = journalTone(event)

    expect(tone).toBe('good')
  })

  it('warns on a tray click the system refused', () => {
    const event = {
      ...CLICKED,
      outcome: { outcome: 'focusFailed', detail: DETAIL }
    } as const

    const tone = journalTone(event)

    expect(tone).toBe('warning')
  })

  it('warns as soon as a single combination is not on the system', () => {
    const tone = journalTone({ kind: 'shortcutsBound', bindings: BINDINGS })

    expect(tone).toBe('warning')
  })

  it('stays neutral when every combination is set or empty', () => {
    const bindings = BINDINGS.filter((binding) => {
      return QUIET_STATUSES.has(binding.status.kind)
    })

    const tone = journalTone({ kind: 'shortcutsBound', bindings })

    expect(tone).toBe('neutral')
  })

  it('reads in the table the tone of a listening that started', () => {
    const tone = journalTone({ kind: 'listening' })

    expect(tone).toBe('good')
  })

  it('reads in the table the tone of an impossible read of the windows', () => {
    const tone = journalTone({ kind: 'scanFailed', detail: DETAIL })

    expect(tone).toBe('warning')
  })
})

describe('journalTime', () => {
  it('writes the hour, the minutes and the seconds on two digits', () => {
    const time = journalTime(MORNING)

    expect(time).toBe('09:05:03')
  })

  it('writes midnight like an ordinary hour', () => {
    const time = journalTime(MIDNIGHT)

    expect(time).toBe('00:00:00')
  })
})

describe('journalTranscript', () => {
  it('carries a header that reads on its own, then one entry per line', () => {
    const transcript = journalTranscript(SNAPSHOT)

    expect(transcript).toBe(
      [
        'Multifus 0.1.0 sur macOS 26.0 (arm64)',
        'Autorisation : accordée, écoute active',
        'AutoFocus : actif, réveil des réduites actif',
        'Déplacement rapide : éteint',
        BINDINGS_LINE,
        'Configuration : /tmp/multifus/config.json',
        'Mise à jour : Vous êtes à jour.',
        'Entrées en mémoire : 2, 15/01/2026 09:05:03 → 15/01/2026 12:30:00',
        'Le fichier du journal sur le disque va plus loin en arrière que ces lignes.',
        '',
        `09:05:03  Écoute des notifications démarrée.`,
        '12:30:00  Alpha est connecté.'
      ].join('\n')
    )
  })

  it('says the authorization refused and the listening stopped', () => {
    const authorization = { granted: false, listening: false, limited: false }

    const transcript = journalTranscript({ ...SNAPSHOT, authorization })

    expect(transcript).toContain('Autorisation : refusée, écoute arrêtée')
  })

  it('says the authorization unknown while no scan has read it', () => {
    const authorization = { granted: null, listening: false, limited: false }

    const transcript = journalTranscript({ ...SNAPSHOT, authorization })

    expect(transcript).toContain('Autorisation : inconnue, écoute arrêtée')
  })

  it('says AutoFocus suspended and the wake of the minimized ones off', () => {
    const transcript = journalTranscript({
      ...SNAPSHOT,
      autoFocusEnabled: false,
      wakesMinimized: false
    })

    expect(transcript).toContain(
      'AutoFocus : suspendu, réveil des réduites inactif'
    )
  })

  it('says the Quick move is on', () => {
    const walk = { ...SNAPSHOT.walk, enabled: true }

    const transcript = journalTranscript({ ...SNAPSHOT, walk })

    expect(transcript).toContain('Déplacement rapide : allumé')
  })

  it('promises no period when nothing is in memory', () => {
    const transcript = journalTranscript({ ...SNAPSHOT, journal: [] })

    expect(transcript).toContain('Entrées en mémoire : 0, aucune entrée')
  })
})
