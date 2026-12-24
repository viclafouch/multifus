import type { JournalEvent, EventOf } from '@/@types/journal'
import type { BoundCombination } from '@/@types/shortcuts'

export type Case<Kind extends JournalEvent['kind']> = {
  readonly event: EventOf<Kind>
  readonly line: string
}

export const DETAIL = 'le système n’a pas répondu'

export const NICKNAME = 'Alpha'

export const BINDINGS = [
  {
    binding: { kind: 'action', action: 'next' },
    accelerator: 'Control+Shift+ArrowRight',
    status: { kind: 'registered' }
  },
  {
    binding: { kind: 'action', action: 'previous' },
    accelerator: null,
    status: { kind: 'unbound' }
  },
  {
    binding: { kind: 'action', action: 'toggleExcluded' },
    accelerator: 'Control+Shift+KeyS',
    status: { kind: 'refused', detail: 'déjà prise' }
  },
  {
    binding: { kind: 'action', action: 'walk' },
    accelerator: 'Control+Shift+KeyX',
    status: { kind: 'invalid', detail: 'touche inconnue' }
  },
  {
    binding: { kind: 'character', nickname: NICKNAME },
    accelerator: 'Control+Shift+KeyP',
    status: { kind: 'registered' }
  }
] as const satisfies readonly BoundCombination[]

export const BINDINGS_LINE =
  'Raccourcis : « Personnage suivant » Control+Shift+ArrowRight · « Personnage précédent » non attribué · « Exclure ou réintégrer » Control+Shift+KeyS refusé (déjà prise) · « Déplacement rapide » Control+Shift+KeyX illisible (touche inconnue) · « Alpha » Control+Shift+KeyP.'
