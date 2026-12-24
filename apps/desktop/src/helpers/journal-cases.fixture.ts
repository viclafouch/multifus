import type { JournalEvent } from '@/@types/journal'
import {
  ROSTER_CASES,
  SETTING_CASES,
  CHARACTER_SHORTCUT_CASES,
  SHORTCUT_CASES,
  MAXIMIZE_ALL_CASES,
  TRAY_CASES
} from '@/helpers/journal-action-cases.fixture'
import {
  NOTIFICATION_CASES,
  RELAY_FAILURE_CASES,
  NOTICE_CASES
} from '@/helpers/journal-run-cases.fixture'
import {
  type Case,
  DETAIL,
  NICKNAME,
  BINDINGS,
  BINDINGS_LINE
} from '@/helpers/journal-subjects.fixture'

type JournalCases = {
  readonly [Kind in JournalEvent['kind']]: readonly Case<Kind>[]
}

export const JOURNAL_CASES = {
  started: [
    {
      event: {
        kind: 'started',
        version: '0.1.0',
        system: 'macOS 26.0 (arm64)',
        launch: 'session'
      },
      line: 'Multifus 0.1.0 a démarré sur macOS 26.0 (arm64), au démarrage de la session.'
    },
    {
      event: {
        kind: 'started',
        version: '0.1.0',
        system: 'macOS 26.0 (arm64)',
        launch: 'byHand'
      },
      line: 'Multifus 0.1.0 a démarré sur macOS 26.0 (arm64), lancé à la main.'
    }
  ],
  launchedAgain: [
    {
      event: { kind: 'launchedAgain' },
      line: 'Multifus tournait déjà : le second lancement s’arrête là.'
    }
  ],
  listening: [
    { event: { kind: 'listening' }, line: 'Écoute des notifications démarrée.' }
  ],
  listeningFailed: [
    {
      event: { kind: 'listeningFailed', detail: DETAIL },
      line: `Écoute des notifications impossible : ${DETAIL}`
    }
  ],
  listeningLost: [
    {
      event: { kind: 'listeningLost', detail: DETAIL },
      line: `Écoute des notifications perdue, Multifus la reprend : ${DETAIL}`
    }
  ],
  silentEar: [
    {
      event: { kind: 'silentEar', minutes: 45 },
      line: 'AutoFocus allumé, Multifus écoute, et rien ne lui est parvenu depuis 45 minutes.'
    },
    {
      event: { kind: 'silentEar', minutes: 1 },
      line: 'AutoFocus allumé, Multifus écoute, et rien ne lui est parvenu depuis 1 minute.'
    }
  ],
  notificationUnreadable: [
    {
      event: { kind: 'notificationUnreadable', detail: DETAIL },
      line: `Notification impossible à lire : ${DETAIL}`
    }
  ],
  authorization: [
    {
      event: { kind: 'authorization', granted: true },
      line: 'Autorisation accordée : les fenêtres sont lisibles.'
    },
    {
      event: { kind: 'authorization', granted: false },
      line: 'Autorisation refusée : les fenêtres ne peuvent pas être lues.'
    }
  ],
  check: [
    {
      event: { kind: 'check', step: 'notifications', open: true },
      line: 'Les notifications : c’est en place.'
    },
    {
      event: { kind: 'check', step: 'focus', open: false },
      line: 'La concentration : ce n’est plus en place, le jeu ne vous appellera pas.'
    }
  ],
  authorizationRequested: [
    {
      event: {
        kind: 'authorizationRequested',
        granted: false,
        failure: DETAIL
      },
      line: `Autorisation demandée : le système n’a pas pu répondre (${DETAIL}).`
    },
    {
      event: { kind: 'authorizationRequested', granted: true, failure: null },
      line: 'Autorisation demandée : accordée.'
    },
    {
      event: { kind: 'authorizationRequested', granted: false, failure: null },
      line: 'Autorisation demandée : pas encore accordée, ce qui est normal dans la seconde qui suit.'
    }
  ],
  characterOnline: [
    {
      event: { kind: 'characterOnline', nickname: NICKNAME },
      line: 'Alpha est connecté.'
    }
  ],
  characterOffline: [
    {
      event: { kind: 'characterOffline', nickname: NICKNAME },
      line: 'Alpha n’est plus connecté.'
    }
  ],
  notification: Object.values(NOTIFICATION_CASES).flat(),
  roster: Object.values(ROSTER_CASES).flat(),
  setting: Object.values(SETTING_CASES).flat(),
  shortcut: Object.values(SHORTCUT_CASES).flat(),
  maximizeAll: Object.values(MAXIMIZE_ALL_CASES).flat(),
  characterShortcut: Object.values(CHARACTER_SHORTCUT_CASES).flat(),
  trayFocus: Object.values(TRAY_CASES).flat(),
  shortcutsBound: [
    {
      event: { kind: 'shortcutsBound', bindings: BINDINGS },
      line: BINDINGS_LINE
    },
    {
      event: {
        kind: 'shortcutsBound',
        bindings: [
          {
            binding: { kind: 'action', action: 'next' },
            accelerator: 'Control+Shift+ArrowRight',
            status: {
              kind: 'duplicate',
              binding: { kind: 'action', action: 'previous' }
            }
          },
          {
            binding: { kind: 'action', action: 'main' },
            accelerator: null,
            status: { kind: 'refused', detail: 'déjà prise' }
          }
        ]
      },
      line: 'Raccourcis : « Personnage suivant » Control+Shift+ArrowRight en doublon avec « Personnage précédent », donc inerte · « Personnage principal » aucune combinaison refusé (déjà prise).'
    },
    {
      event: {
        kind: 'shortcutsBound',
        bindings: [
          {
            binding: { kind: 'character', nickname: NICKNAME },
            accelerator: 'Control+Shift+KeyP',
            status: {
              kind: 'duplicate',
              binding: { kind: 'action', action: 'next' }
            }
          }
        ]
      },
      line: 'Raccourcis : « Alpha » Control+Shift+KeyP en doublon avec « Personnage suivant », donc inerte.'
    }
  ],
  shortcutsFailed: [
    {
      event: { kind: 'shortcutsFailed', detail: DETAIL },
      line: `Les raccourcis ne sont pas fiables : ${DETAIL}`
    }
  ],
  scanFailed: [
    {
      event: { kind: 'scanFailed', detail: DETAIL },
      line: `Lecture des fenêtres impossible : ${DETAIL}`
    }
  ],
  wakesFailed: [
    {
      event: { kind: 'wakesFailed', detail: DETAIL },
      line: `Le tour ne sera pas prévenu par le système, il passera une fois par seconde : ${DETAIL}`
    }
  ],
  saveFailed: [
    {
      event: { kind: 'saveFailed', detail: DETAIL },
      line: `Configuration non enregistrée : ${DETAIL}`
    }
  ],
  openFailed: [
    {
      event: { kind: 'openFailed', detail: DETAIL },
      line: `Le système n’a pas pu ouvrir cet élément : ${DETAIL}`
    }
  ],
  snapshotFailed: [
    {
      event: { kind: 'snapshotFailed', detail: DETAIL },
      line: `La fenêtre n’a pas reçu le tableau de bord : ${DETAIL}`
    }
  ],
  trayFailed: [
    {
      event: { kind: 'trayFailed', detail: DETAIL },
      line: `La barre système n’est pas fiable : ${DETAIL}`
    }
  ],
  windowFailed: [
    {
      event: { kind: 'windowFailed', detail: DETAIL },
      line: `La fenêtre de Multifus n’a pas suivi : ${DETAIL}`
    }
  ],
  clientMaximized: [
    {
      event: { kind: 'clientMaximized' },
      line: 'Un client Dofus vient d’ouvrir : sa fenêtre a été agrandie à l’écran.'
    }
  ],
  shortTitlesFailed: [
    {
      event: { kind: 'shortTitlesFailed', detail: DETAIL },
      line: `Titre d’une fenêtre impossible à changer : ${DETAIL}`
    }
  ],
  windowIconFailed: [
    {
      event: { kind: 'windowIconFailed', detail: DETAIL },
      line: `Icône d’une fenêtre impossible à poser : ${DETAIL}`
    }
  ],
  clientMaximizeFailed: [
    {
      event: { kind: 'clientMaximizeFailed', detail: DETAIL },
      line: `Agrandissement de la fenêtre d’un client impossible : ${DETAIL}`
    }
  ],
  clientsCountFailed: [
    {
      event: { kind: 'clientsCountFailed', detail: DETAIL },
      line: `Le compte des fenêtres du jeu n’est pas arrivé à l’écran : ${DETAIL}`
    }
  ],
  configLoadFailed: [
    {
      event: {
        kind: 'configLoadFailed',
        detail: DETAIL,
        quarantined: '/tmp/multifus/config.json.bak'
      },
      line: `Configuration non chargée, Multifus est reparti sur ses réglages par défaut (${DETAIL}). Fichier mis de côté : /tmp/multifus/config.json.bak`
    },
    {
      event: { kind: 'configLoadFailed', detail: DETAIL, quarantined: null },
      line: `Configuration non chargée, Multifus est reparti sur ses réglages par défaut (${DETAIL}). Rien n’a été déplacé.`
    }
  ],
  configNotSetAside: [
    {
      event: { kind: 'configNotSetAside', detail: DETAIL },
      line: `Configuration illisible et impossible à déplacer, le prochain enregistrement l’écrasera : ${DETAIL}`
    }
  ],
  startAtLoginReconciled: [
    {
      event: { kind: 'startAtLoginReconciled', enabled: true },
      line: 'Démarrage avec la session actif, enregistrement réécrit.'
    },
    {
      event: { kind: 'startAtLoginReconciled', enabled: false },
      line: 'Démarrage avec la session inactif, aucun enregistrement.'
    }
  ],
  startAtLoginFailed: [
    {
      event: { kind: 'startAtLoginFailed', detail: DETAIL },
      line: `Démarrage avec la session impossible : ${DETAIL}`
    }
  ],
  panicked: [
    {
      event: { kind: 'panicked', work: 'scan', detail: DETAIL },
      line: `La lecture des fenêtres a échoué brutalement, et a repris (${DETAIL}).`
    },
    {
      event: { kind: 'panicked', work: 'shortcuts', detail: DETAIL },
      line: `La réponse à un raccourci a échoué brutalement, et a repris (${DETAIL}).`
    },
    {
      event: { kind: 'panicked', work: 'tray', detail: DETAIL },
      line: `La réponse à un clic dans la barre système a échoué brutalement, et a repris (${DETAIL}).`
    }
  ],
  panickedElsewhere: [
    {
      event: { kind: 'panickedElsewhere', detail: DETAIL },
      line: `Une partie de Multifus a échoué brutalement : ${DETAIL}`
    }
  ],
  screenStopped: [
    {
      event: { kind: 'screenStopped', detail: DETAIL },
      line: `L’écran s’est arrêté : ${DETAIL}`
    }
  ],
  updateAvailable: [
    {
      event: { kind: 'updateAvailable', version: '1.4.0' },
      line: 'La version 1.4.0 est disponible.'
    }
  ],
  updateUpToDate: [
    {
      event: { kind: 'updateUpToDate' },
      line: 'Aucune version plus récente.'
    }
  ],
  updateFailed: [
    {
      event: { kind: 'updateFailed', detail: DETAIL },
      line: `Vérification de version impossible : ${DETAIL}`
    }
  ],
  relayPaired: [
    { event: { kind: 'relayPaired' }, line: 'Robot Telegram relié.' }
  ],
  relayUnpaired: [
    {
      event: { kind: 'relayUnpaired' },
      line: 'Robot Telegram retiré, son code effacé du trousseau.'
    }
  ],
  relayEnabled: [
    {
      event: { kind: 'relayEnabled', surface: 'tray' },
      line: 'Envoi des messages privés activé depuis la barre système.'
    },
    {
      event: { kind: 'relayEnabled', surface: 'window' },
      line: 'Envoi des messages privés activé depuis la fenêtre.'
    }
  ],
  relayTestSent: [
    {
      event: { kind: 'relayTestSent' },
      line: 'Message d’essai envoyé sur le téléphone.'
    }
  ],
  relayDisabled: [
    {
      event: { kind: 'relayDisabled', reason: 'shortcut' },
      line: 'Envoi sur le téléphone coupé : un raccourci a été frappé depuis le jeu.'
    },
    {
      event: { kind: 'relayDisabled', reason: 'tray' },
      line: 'Envoi sur le téléphone coupé depuis la barre système.'
    },
    {
      event: { kind: 'relayDisabled', reason: 'window' },
      line: 'Envoi sur le téléphone coupé depuis la fenêtre.'
    },
    {
      event: { kind: 'relayDisabled', reason: 'noRelayedCharacter' },
      line: 'Envoi sur le téléphone coupé : le dernier personnage relayé a été décoché.'
    },
    {
      event: { kind: 'relayDisabled', reason: 'noLongerPaired' },
      line: 'Envoi sur le téléphone coupé : il n’y a plus de robot où écrire.'
    }
  ],
  relayFailed: Object.values(RELAY_FAILURE_CASES).flat(),
  relaySent: [
    {
      event: { kind: 'relaySent', nickname: NICKNAME },
      line: 'Alpha : message privé relayé sur le téléphone.'
    }
  ],
  relayNoticeSent: Object.values(NOTICE_CASES).flat(),
  displayAwake: [
    {
      event: { kind: 'displayAwake', held: true },
      line: 'Écran tenu éveillé : il y a des messages privés à écouter.'
    },
    {
      event: { kind: 'displayAwake', held: false },
      line: 'Écran relâché : plus aucun personnage relayé n’est connecté.'
    }
  ],
  displayAwakeFailed: [
    {
      event: { kind: 'displayAwakeFailed', detail: DETAIL },
      line: `Écran impossible à tenir éveillé, la session peut se verrouiller : ${DETAIL}`
    }
  ],
  walkEnabled: [
    {
      event: { kind: 'walkEnabled', enabled: true, from: 'shortcut' },
      line: 'Déplacement rapide allumé depuis un raccourci.'
    },
    {
      event: { kind: 'walkEnabled', enabled: false, from: 'tray' },
      line: 'Déplacement rapide éteint depuis la barre système.'
    },
    {
      event: { kind: 'walkEnabled', enabled: false, from: 'listeningLost' },
      line: 'Déplacement rapide éteint depuis Multifus, qui n’écoutait plus les clics.'
    },
    {
      event: { kind: 'walkEnabled', enabled: false, from: 'noWindowLeft' },
      line: 'Déplacement rapide éteint depuis Multifus, qui n’avait plus une fenêtre à parcourir.'
    }
  ],
  walkIdle: [
    {
      event: { kind: 'walkIdle', reason: 'nobodyInCycle' },
      line: 'Déplacement rapide : personne dans le défilement, le clic n’a nulle part où aller.'
    },
    {
      event: { kind: 'walkIdle', reason: 'tooSlow' },
      line: 'Déplacement rapide : la fenêtre suivante a mis plus de temps que prévu à passer devant.'
    }
  ],
  walkListeningResumed: [
    {
      event: { kind: 'walkListeningResumed' },
      line: 'Déplacement rapide : le système avait cessé de transmettre les clics, ils reviennent.'
    }
  ],
  walkListeningLost: [
    {
      event: { kind: 'walkListeningLost' },
      line: 'Déplacement rapide : le système a cessé de transmettre les clics, et n’a pas repris.'
    }
  ],
  walkListeningRefused: [
    {
      event: { kind: 'walkListeningRefused', detail: DETAIL },
      line: `Déplacement rapide impossible à allumer, Multifus n’écoute pas les clics : ${DETAIL}`
    }
  ],
  walkSwitchFailed: [
    {
      event: { kind: 'walkSwitchFailed', detail: DETAIL },
      line: `Déplacement rapide : la fenêtre suivante n’est pas passée devant : ${DETAIL}`
    }
  ],
  bannerFailed: [
    {
      event: { kind: 'bannerFailed', detail: DETAIL },
      line: `La bannière du Déplacement rapide n’a pas suivi : ${DETAIL}`
    }
  ],
  runeTableFailed: [
    {
      event: { kind: 'runeTableFailed', detail: DETAIL },
      line: `Le tableau des runes n’a pas suivi : ${DETAIL}`
    }
  ],
  notesFailed: [
    {
      event: { kind: 'notesFailed', detail: DETAIL },
      line: `Les notes n’ont pas suivi : ${DETAIL}`
    }
  ],
  noteLoadFailed: [
    {
      event: {
        kind: 'noteLoadFailed',
        detail: DETAIL,
        setAside: '/tmp/multifus/note.invalid-1.json'
      },
      line: `Note illisible, les notes repartent vides (${DETAIL}). Fichier mis de côté : /tmp/multifus/note.invalid-1.json`
    },
    {
      event: { kind: 'noteLoadFailed', detail: DETAIL, setAside: null },
      line: `Note illisible et impossible à déplacer : elle ne sera pas écrasée, et rien de ce qui est écrit ne sera enregistré (${DETAIL}).`
    }
  ],
  noteSaveFailed: [
    {
      event: { kind: 'noteSaveFailed', detail: DETAIL },
      line: `Note non enregistrée : ${DETAIL}`
    }
  ],
  wheelFailed: [
    {
      event: { kind: 'wheelFailed', detail: DETAIL },
      line: `La roue n’a pas suivi : ${DETAIL}`
    }
  ],
  wheelPicked: [
    {
      event: {
        kind: 'wheelPicked',
        outcome: { outcome: 'focused', nickname: NICKNAME }
      },
      line: `La roue a ramené ${NICKNAME} devant.`
    },
    {
      event: {
        kind: 'wheelPicked',
        outcome: { outcome: 'noWindow', nickname: NICKNAME }
      },
      line: `La roue : la fenêtre de ${NICKNAME} a disparu.`
    },
    {
      event: {
        kind: 'wheelPicked',
        outcome: { outcome: 'focusFailed', nickname: NICKNAME, detail: DETAIL }
      },
      line: `La roue : le système a refusé de ramener ${NICKNAME} devant (${DETAIL}).`
    }
  ],
  reset: [{ event: { kind: 'reset' }, line: 'Configuration remise à zéro.' }],
  quit: [
    {
      event: { kind: 'quit' },
      line: 'Multifus a été quitté depuis la barre système.'
    }
  ]
} as const satisfies JournalCases
