import type {
  CharacterShortcutOutcome,
  MaximizeAllOutcome,
  RosterChange,
  SettingChange,
  ShortcutOutcome,
  TrayOutcome
} from '@/@types/journal'
import { type Case, DETAIL, NICKNAME } from '@/helpers/journal-subjects.fixture'

export const ROSTER_CASES = {
  excluded: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'excluded', nickname: NICKNAME }
      },
      line: 'Alpha exclu.'
    }
  ],
  included: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'included', nickname: NICKNAME }
      },
      line: 'Alpha réintégré.'
    }
  ],
  genderExcluded: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'genderExcluded', gender: 'male', excluded: true }
      },
      line: 'Tous les hommes connectés sont exclus.'
    },
    {
      event: {
        kind: 'roster',
        change: { kind: 'genderExcluded', gender: 'female', excluded: false }
      },
      line: 'Toutes les femmes connectées sont réintégrées.'
    }
  ],
  classAssigned: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'classAssigned', nickname: NICKNAME, class: 'cra' }
      },
      line: 'Alpha est assigné comme Crâ.'
    },
    {
      event: {
        kind: 'roster',
        change: { kind: 'classAssigned', nickname: NICKNAME, class: null }
      },
      line: 'Classe retirée à Alpha.'
    }
  ],
  colorAssigned: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'colorAssigned', nickname: NICKNAME, color: 'sky' }
      },
      line: 'Alpha est marqué en Ciel.'
    },
    {
      event: {
        kind: 'roster',
        change: { kind: 'colorAssigned', nickname: NICKNAME, color: null }
      },
      line: 'Couleur retirée à Alpha.'
    }
  ],
  genderAssigned: [
    {
      event: {
        kind: 'roster',
        change: {
          kind: 'genderAssigned',
          nickname: NICKNAME,
          gender: 'female'
        }
      },
      line: 'Alpha est assigné comme femme.'
    },
    {
      event: {
        kind: 'roster',
        change: { kind: 'genderAssigned', nickname: NICKNAME, gender: null }
      },
      line: 'Sexe retiré à Alpha.'
    }
  ],
  reordered: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'reordered', order: [NICKNAME, 'Beta'] }
      },
      line: 'Ordre du défilement : Alpha, Beta.'
    },
    {
      event: { kind: 'roster', change: { kind: 'reordered', order: [] } },
      line: 'Ordre du défilement modifié, roster vide.'
    }
  ],
  removed: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'removed', nickname: NICKNAME }
      },
      line: 'Alpha retiré du roster.'
    }
  ],
  relayed: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'relayed', nickname: NICKNAME, relayed: true }
      },
      line: 'Alpha est relayé.'
    },
    {
      event: {
        kind: 'roster',
        change: { kind: 'relayed', nickname: NICKNAME, relayed: false }
      },
      line: 'Alpha n’est plus relayé.'
    }
  ],
  main: [
    {
      event: {
        kind: 'roster',
        change: { kind: 'main', nickname: NICKNAME, main: true }
      },
      line: 'Alpha devient votre personnage principal.'
    },
    {
      event: {
        kind: 'roster',
        change: { kind: 'main', nickname: NICKNAME, main: false }
      },
      line: 'Alpha n’est plus votre personnage principal.'
    }
  ]
} as const satisfies Record<RosterChange['kind'], readonly Case<'roster'>[]>

export const SETTING_CASES = {
  autoFocusEnabled: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'autoFocusEnabled', enabled: true, from: 'tray' }
      },
      line: 'AutoFocus activé depuis la barre système.'
    },
    {
      event: {
        kind: 'setting',
        change: { kind: 'autoFocusEnabled', enabled: false, from: 'window' }
      },
      line: 'AutoFocus désactivé depuis la fenêtre.'
    }
  ],
  autoFocusKind: [
    {
      event: {
        kind: 'setting',
        change: {
          kind: 'autoFocusKind',
          notificationKind: 'private_message',
          enabled: true
        }
      },
      line: 'AutoFocus, type Message privé activé.'
    }
  ],
  wakesMinimized: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'wakesMinimized', wakes: false, from: 'tray' }
      },
      line: 'Réveil des fenêtres réduites désactivé depuis la barre système.'
    }
  ],
  maximizeOnLaunch: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'maximizeOnLaunch', maximize: true }
      },
      line: 'Agrandissement des fenêtres au lancement activé.'
    },
    {
      event: {
        kind: 'setting',
        change: { kind: 'maximizeOnLaunch', maximize: false }
      },
      line: 'Agrandissement des fenêtres au lancement désactivé.'
    }
  ],
  paintPortraits: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'paintPortraits', paint: true }
      },
      line: 'Tête de classe dans la barre des tâches activée.'
    },
    {
      event: {
        kind: 'setting',
        change: { kind: 'paintPortraits', paint: false }
      },
      line: 'Tête de classe dans la barre des tâches désactivée.'
    }
  ],
  ungroupTaskbar: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'ungroupTaskbar', ungroup: true }
      },
      line: 'Un bouton par personnage dans la barre des tâches activé.'
    },
    {
      event: {
        kind: 'setting',
        change: { kind: 'ungroupTaskbar', ungroup: false }
      },
      line: 'Un bouton par personnage dans la barre des tâches désactivé.'
    }
  ],
  shareStats: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'shareStats', share: true }
      },
      line: 'Partage des statistiques d’usage activé.'
    },
    {
      event: {
        kind: 'setting',
        change: { kind: 'shareStats', share: false }
      },
      line: 'Partage des statistiques d’usage désactivé.'
    }
  ],
  shortTitles: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'shortTitles', short: true }
      },
      line: 'Pseudo seul dans le titre des fenêtres activé.'
    },
    {
      event: {
        kind: 'setting',
        change: { kind: 'shortTitles', short: false }
      },
      line: 'Pseudo seul dans le titre des fenêtres désactivé.'
    }
  ],
  relayBody: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'relayBody', sendBody: true }
      },
      line: 'Envoi du texte des messages privés activé.'
    }
  ],

  language: [
    {
      event: {
        kind: 'setting',
        change: { kind: 'language', language: 'en' }
      },
      line: 'Langue de Multifus : English.'
    }
  ]
} as const satisfies Record<SettingChange['kind'], readonly Case<'setting'>[]>

export const CHARACTER_SHORTCUT_CASES = {
  focused: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'focused' }
      },
      line: 'Raccourci de Alpha : sa fenêtre passe au premier plan.'
    }
  ],
  alreadyThere: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'alreadyThere' }
      },
      line: 'Raccourci de Alpha : vous y êtes déjà.'
    }
  ],
  notInRoster: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'notInRoster' }
      },
      line: 'Raccourci de Alpha : il n’est plus dans le roster.'
    }
  ],
  noWindow: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'noWindow' }
      },
      line: 'Raccourci de Alpha : sa fenêtre a disparu.'
    }
  ],
  outsideGame: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'outsideGame' }
      },
      line: 'Raccourci de Alpha : ignoré, aucune fenêtre Dofus au premier plan.'
    }
  ],
  focusFailed: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'focusFailed', detail: DETAIL }
      },
      line: `Raccourci de Alpha : le système a refusé de le ramener au premier plan (${DETAIL}).`
    }
  ],
  foregroundUnknown: [
    {
      event: {
        kind: 'characterShortcut',
        nickname: NICKNAME,
        outcome: { outcome: 'foregroundUnknown', detail: DETAIL }
      },
      line: `Raccourci de Alpha : impossible de savoir quelle fenêtre est au premier plan (${DETAIL}).`
    }
  ]
} as const satisfies Record<
  CharacterShortcutOutcome['outcome'],
  readonly Case<'characterShortcut'>[]
>

export const SHORTCUT_CASES = {
  focused: [
    {
      event: {
        kind: 'shortcut',
        action: 'next',
        outcome: { outcome: 'focused', nickname: NICKNAME }
      },
      line: 'Personnage suivant : Alpha au premier plan.'
    }
  ],
  excluded: [
    {
      event: {
        kind: 'shortcut',
        action: 'toggleExcluded',
        outcome: { outcome: 'excluded', nickname: NICKNAME }
      },
      line: 'Exclure ou réintégrer : Alpha exclu.'
    }
  ],
  included: [
    {
      event: {
        kind: 'shortcut',
        action: 'toggleExcluded',
        outcome: { outcome: 'included', nickname: NICKNAME }
      },
      line: 'Exclure ou réintégrer : Alpha réintégré.'
    }
  ],
  outsideGame: [
    {
      event: {
        kind: 'shortcut',
        action: 'next',
        outcome: { outcome: 'outsideGame' }
      },
      line: 'Personnage suivant : ignoré, aucune fenêtre Dofus au premier plan.'
    }
  ],
  notInRoster: [
    {
      event: {
        kind: 'shortcut',
        action: 'previous',
        outcome: { outcome: 'notInRoster', nickname: NICKNAME }
      },
      line: 'Personnage précédent : Alpha n’est pas encore dans le roster.'
    }
  ],
  nobodyInCycle: [
    {
      event: {
        kind: 'shortcut',
        action: 'next',
        outcome: { outcome: 'nobodyInCycle' }
      },
      line: 'Personnage suivant : personne dans le défilement.'
    }
  ],
  noMain: [
    {
      event: {
        kind: 'shortcut',
        action: 'main',
        outcome: { outcome: 'noMain' }
      },
      line: 'Personnage principal : vous n’en avez pas encore choisi un.'
    }
  ],
  alreadyThere: [
    {
      event: {
        kind: 'shortcut',
        action: 'main',
        outcome: { outcome: 'alreadyThere', nickname: NICKNAME }
      },
      line: 'Personnage principal : vous êtes déjà sur Alpha.'
    }
  ],
  noWindow: [
    {
      event: {
        kind: 'shortcut',
        action: 'next',
        outcome: { outcome: 'noWindow', nickname: NICKNAME }
      },
      line: 'Personnage suivant : la fenêtre de Alpha a disparu.'
    },
    {
      event: {
        kind: 'shortcut',
        action: 'main',
        outcome: { outcome: 'noWindow', nickname: NICKNAME }
      },
      line: 'Personnage principal : la fenêtre de Alpha a disparu.'
    }
  ],
  focusFailed: [
    {
      event: {
        kind: 'shortcut',
        action: 'next',
        outcome: { outcome: 'focusFailed', nickname: NICKNAME, detail: DETAIL }
      },
      line: `Personnage suivant : le système a refusé de ramener Alpha au premier plan (${DETAIL}).`
    }
  ],
  foregroundUnknown: [
    {
      event: {
        kind: 'shortcut',
        action: 'previous',
        outcome: { outcome: 'foregroundUnknown', detail: DETAIL }
      },
      line: `Personnage précédent : impossible de savoir quelle fenêtre est au premier plan (${DETAIL}).`
    }
  ]
} as const satisfies Record<
  ShortcutOutcome['outcome'],
  readonly Case<'shortcut'>[]
>

export const MAXIMIZE_ALL_SUBJECT = 'Agrandir les fenêtres'

export const MAXIMIZE_ALL_CASES = {
  asked: [
    {
      event: {
        kind: 'maximizeAll',
        from: 'tray',
        outcome: { outcome: 'asked', windows: 6 }
      },
      line: `${MAXIMIZE_ALL_SUBJECT}, depuis la barre système : demandé à 6 clients.`
    },
    {
      event: {
        kind: 'maximizeAll',
        from: 'shortcut',
        outcome: { outcome: 'asked', windows: 1 }
      },
      line: `${MAXIMIZE_ALL_SUBJECT}, depuis un raccourci : demandé à un client.`
    }
  ],
  nothingMoved: [
    {
      event: {
        kind: 'maximizeAll',
        from: 'window',
        outcome: { outcome: 'nothingMoved' }
      },
      line: `${MAXIMIZE_ALL_SUBJECT}, depuis la fenêtre : aucun client n’a accepté.`
    }
  ],
  noClient: [
    {
      event: {
        kind: 'maximizeAll',
        from: 'window',
        outcome: { outcome: 'noClient' }
      },
      line: `${MAXIMIZE_ALL_SUBJECT}, depuis la fenêtre : aucun client Dofus ouvert.`
    }
  ],
  denied: [
    {
      event: {
        kind: 'maximizeAll',
        from: 'tray',
        outcome: { outcome: 'denied' }
      },
      line: `${MAXIMIZE_ALL_SUBJECT}, depuis la barre système : l’autorisation manque.`
    }
  ],
  refused: [
    {
      event: {
        kind: 'maximizeAll',
        from: 'shortcut',
        outcome: { outcome: 'refused', detail: DETAIL }
      },
      line: `${MAXIMIZE_ALL_SUBJECT}, depuis un raccourci : lecture des fenêtres impossible (${DETAIL}).`
    }
  ]
} as const satisfies Record<
  MaximizeAllOutcome['outcome'],
  readonly Case<'maximizeAll'>[]
>

export const TRAY_CASES = {
  focused: [
    {
      event: {
        kind: 'trayFocus',
        nickname: NICKNAME,
        outcome: { outcome: 'focused' }
      },
      line: 'Barre système : Alpha au premier plan.'
    }
  ],
  noWindow: [
    {
      event: {
        kind: 'trayFocus',
        nickname: NICKNAME,
        outcome: { outcome: 'noWindow' }
      },
      line: 'Barre système : la fenêtre de Alpha a disparu.'
    }
  ],
  focusFailed: [
    {
      event: {
        kind: 'trayFocus',
        nickname: NICKNAME,
        outcome: { outcome: 'focusFailed', detail: DETAIL }
      },
      line: `Barre système : le système a refusé de ramener Alpha au premier plan (${DETAIL}).`
    }
  ]
} as const satisfies Record<
  TrayOutcome['outcome'],
  readonly Case<'trayFocus'>[]
>
