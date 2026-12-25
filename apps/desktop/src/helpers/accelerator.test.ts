import { describe, expect, it } from 'vitest'
import type { KeyLabels } from '@/@types/system'
import {
  acceleratorParts,
  capture,
  heldModifiers,
  keyLabel
} from '@/helpers/accelerator'

const NOTHING_HELD = {
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false
}

describe('capture', () => {
  it('writes the modifiers in the order of the table and not of the press', () => {
    const press = {
      code: 'KeyA',
      ctrlKey: true,
      altKey: true,
      shiftKey: true,
      metaKey: true
    }

    const result = capture(press)

    expect(result).toStrictEqual({
      status: 'captured',
      accelerator: 'Control+Alt+Shift+Super+KeyA'
    })
  })

  it('waits for the rest when the press is only modifiers', () => {
    const press = { ...NOTHING_HELD, code: 'ShiftLeft', shiftKey: true }

    const result = capture(press)

    expect(result).toStrictEqual({ status: 'waiting' })
  })

  it('takes a function key alone, anywhere but on a Mac', () => {
    const result = capture({ ...NOTHING_HELD, code: 'F5' })

    expect(result).toStrictEqual({ status: 'captured', accelerator: 'F5' })
  })

  it('refuses the paste combination, which every program needs for itself', () => {
    const press = { ...NOTHING_HELD, code: 'KeyV', ctrlKey: true }

    const result = capture(press)

    expect(result).toStrictEqual({
      status: 'rejected',
      reason: 'pasteCombination'
    })
  })

  it('lets through the paste key under another modifier', () => {
    const press = { ...NOTHING_HELD, code: 'KeyV', ctrlKey: true, altKey: true }

    const result = capture(press)

    expect(result).toStrictEqual({
      status: 'captured',
      accelerator: 'Control+Alt+KeyV'
    })
  })

  it('refuses a key the parser of the plugin does not know', () => {
    const press = { ...NOTHING_HELD, code: 'ContextMenu', ctrlKey: true }

    const result = capture(press)

    expect(result).toStrictEqual({
      status: 'rejected',
      reason: 'unsupportedKey'
    })
  })
})

describe('heldModifiers', () => {
  it('returns the held modifiers in the order they are written', () => {
    const press = {
      ctrlKey: true,
      altKey: false,
      shiftKey: true,
      metaKey: true
    }

    const held = heldModifiers(press)

    expect(held).toStrictEqual(['Control', 'Shift', 'Super'])
  })
})

describe('acceleratorParts', () => {
  it('resolves the aliases of the modifiers and of the arrows', () => {
    const parts = acceleratorParts('Ctrl+Shift+Right')

    expect(parts).toStrictEqual(['Control', 'Shift', 'ArrowRight'])
  })

  it('puts the modifiers back in front of the key', () => {
    const parts = acceleratorParts('KeyA+Shift+Control')

    expect(parts).toStrictEqual(['Control', 'Shift', 'KeyA'])
  })

  it('drops the spaces around the parts', () => {
    const parts = acceleratorParts(' Cmd + KeyA ')

    expect(parts).toStrictEqual(['Super', 'KeyA'])
  })
})

const AZERTY: KeyLabels = {
  KeyA: 'Q',
  KeyQ: 'A',
  KeyW: 'Z',
  KeyZ: 'W',
  Semicolon: 'M'
}

describe('keyLabel', () => {
  it('returns the digit of a numeric key', () => {
    expect(keyLabel('Digit5')).toBe('5')
  })

  it('names the numeric keypad in front of its digit', () => {
    expect(keyLabel('Numpad7')).toBe('Pavé 7')
  })

  it('reads the table before reading the prefix', () => {
    expect(keyLabel('NumpadAdd')).toBe('Pavé +')
  })

  it('returns an unknown token as it is', () => {
    expect(keyLabel('F13')).toBe('F13')
  })

  it('writes the letter of the user keyboard before its own', () => {
    expect(keyLabel('KeyW', AZERTY)).toBe('Z')
    expect(keyLabel('KeyA', AZERTY)).toBe('Q')
    expect(keyLabel('Semicolon', AZERTY)).toBe('M')
  })

  it('keeps its letters for a key the keyboard does not name', () => {
    expect(keyLabel('KeyB', AZERTY)).toBe('B')
    expect(keyLabel('ArrowRight', AZERTY)).toBe('→')
  })

  it('keeps its letters when the system could say nothing', () => {
    expect(keyLabel('KeyW', {})).toBe('W')
  })
})
