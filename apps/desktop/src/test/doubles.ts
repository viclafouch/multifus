import { expect } from 'vitest'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Display } from '@/@types/display'
import type { Onboarding } from '@/@types/onboarding'
import type { Character } from '@/@types/roster'
import type { Snapshot } from '@/@types/snapshot'
import type { WheelSize, WheelSlice } from '@/@types/wheel'
import { OPENING_WAIT_MS } from '@/constants/loops'
import type { SystemInternals } from '@/test/system-internals'

export const APPLE_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
export const WINDOWS_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'

const WINDOWS_TEN = {
  platform: 'windows',
  version: '10.0.19045'
} as const satisfies SystemInternals

const OVERRIDE_MACOS = {
  platform: 'macos',
  version: '27.3.1'
} as const satisfies SystemInternals

const runOn = (system: SystemInternals) => {
  Object.defineProperty(globalThis, '__TAURI_OS_PLUGIN_INTERNALS__', {
    configurable: true,
    value: system
  })
}

export const runOnWindowsTen = () => {
  runOn(WINDOWS_TEN)
}

export const runOnOverrideMacos = () => {
  runOn(OVERRIDE_MACOS)
}

export const NO_BREAK_SPACE = '\u00A0'
export const NARROW_NO_BREAK_SPACE = '\u202F'

export function pending(): Promise<never> {
  return new Promise(() => {})
}

const LATE_DIALOG_MARGIN_MS = 800

const LATE_DIALOG_WAIT_MS = OPENING_WAIT_MS + LATE_DIALOG_MARGIN_MS

export const findLateDialog = () => {
  return screen.findByRole('dialog', {}, { timeout: LATE_DIALOG_WAIT_MS })
}

export const findLateButton = (name: string) => {
  return screen.findByRole('button', { name }, { timeout: LATE_DIALOG_WAIT_MS })
}

const BLANK_CHARACTER: Character = {
  nickname: 'Alpha',
  gender: 'male',
  class: 'iop',
  color: null,
  main: false,
  excluded: false,
  online: true,
  relayed: true,
  shortcut: null,
  shortcutStatus: { kind: 'unbound' }
}

export const characterOf = (fields: Partial<Character> = {}) => {
  return { ...BLANK_CHARACTER, ...fields }
}

type Combination = {
  readonly code: string
  readonly ctrlKey?: boolean
  readonly altKey?: boolean
  readonly shiftKey?: boolean
  readonly metaKey?: boolean
}

const heldBy = ({ ctrlKey, altKey, shiftKey, metaKey }: Combination) => {
  return [
    ctrlKey === true ? 'Control' : null,
    altKey === true ? 'Alt' : null,
    shiftKey === true ? 'Shift' : null,
    metaKey === true ? 'Meta' : null
  ].filter((modifier) => {
    return modifier !== null
  })
}

export const strike = async (field: HTMLElement, combination: Combination) => {
  const user = userEvent.setup()
  const held = heldBy(combination)

  const pressed = held.map((modifier) => {
    return `{${modifier}>}`
  })
  const released = held.map((modifier) => {
    return `{/${modifier}}`
  })

  act(() => {
    field.focus()
  })
  await user.keyboard(
    [...pressed, `[${combination.code}]`, ...released].join('')
  )
}

export const itemAt = <Item>(items: readonly Item[], rank: number) => {
  const item = items[rank]

  if (item === undefined) {
    throw new Error(`nothing stands at rank ${rank}`)
  }

  return item
}

export const decorOf = (selector: string, root: ParentNode = document) => {
  // oxlint-disable-next-line testing-library/no-node-access -- the decor stays out of the accessibility tree, so no query reaches it
  return [...root.querySelectorAll(selector)]
}

export const textsOf = (selector: string, root?: ParentNode) => {
  return decorOf(selector, root).map((drawn) => {
    return drawn.textContent
  })
}

export const keyCapsOf = (field?: HTMLElement) => {
  return textsOf('kbd', field)
}

export const gaugeNamed = (label: string) => {
  const named = screen.getByText(label)
  const found = screen
    .getAllByRole('slider', { hidden: true })
    .find((slider) => {
      return slider.getAttribute('aria-labelledby') === named.id
    })

  if (found === undefined) {
    throw new Error(`No gauge named ${label}`)
  }

  return found
}

export const FULL_SCREEN_SYSTEMS = [
  { system: 'a Mac', agent: APPLE_AGENT, shown: ['warning'] },
  { system: 'Windows', agent: WINDOWS_AGENT, shown: [] }
] as const

export const notesSaying = (line: string) => {
  const warnings = decorOf('.note-warning')

  return screen.queryAllByText(line).map((written) => {
    const isWarning = warnings.some((warning) => {
      return warning.contains(written)
    })

    return isWarning ? 'warning' : 'plain'
  })
}

export const removalOf = (nickname: string) => {
  return { name: `Retirer ${nickname} du roster` }
}

export const removableAmong = (nicknames: readonly string[]) => {
  return nicknames.filter((nickname) => {
    return screen.queryByRole('button', removalOf(nickname)) !== null
  })
}

type Point = Readonly<{
  x: number
  y: number
}>

const onScreen = ({ x, y }: Point) => {
  return { x, y, screenX: x, screenY: y }
}

export const pressAt = (target: Element, point: Point) => {
  return { keys: '[MouseLeft>]', target, coords: onScreen(point) }
}

export const dragTo = (target: Element, point: Point) => {
  return { target, coords: onScreen(point) }
}

export const releaseAt = (target: Element, point: Point) => {
  return { keys: '[/MouseLeft]', target, coords: onScreen(point) }
}

const BLANK_SCREEN: Display = {
  name: 'Écran intégré',
  width: 1512,
  height: 982,
  primary: true
}

export const displayOf = (fields: Partial<Display> = {}) => {
  return { ...BLANK_SCREEN, ...fields }
}

export const waitForFrame = async (
  name: string,
  { width, height }: Display
) => {
  await waitFor(() => {
    expect(screen.getByRole('group', { name }).style.aspectRatio).toBe(
      `${width / height} / 1`
    )
  })
}

const BLANK_SLICE: WheelSlice = {
  nickname: 'Alpha',
  class: 'iop',
  gender: 'male',
  color: null,
  main: false,
  here: false
}

export const wheelSliceOf = (fields: Partial<WheelSlice> = {}) => {
  return { ...BLANK_SLICE, ...fields }
}

const BLANK_ONBOARDING: Onboarding = {
  done: true,
  steps: [
    { step: 'authorization', check: 'ready', proven: false },
    { step: 'notifications', check: 'unknown', proven: false },
    { step: 'focus', check: 'unknown', proven: false },
    { step: 'gameSetting', check: 'unknown', proven: false },
    { step: 'proof', check: 'unknown', proven: false }
  ],
  hasNotice: false
}

export const onboardingOf = (fields: Partial<Onboarding> = {}) => {
  return { ...BLANK_ONBOARDING, ...fields }
}

const DEMO_TEAM = Array.from({ length: 8 }, (_, rank) => {
  return wheelSliceOf({ nickname: `Faux ${rank + 1}`, here: rank === 0 })
})

const BLANK_WHEEL_SIZE: WheelSize = {
  diameter: 400,
  smallest: 280,
  widest: 720,
  step: 20,
  deadZone: 0.32,
  demo: DEMO_TEAM
}

export const wheelSizeOf = (fields: Partial<WheelSize> = {}) => {
  return { ...BLANK_WHEEL_SIZE, ...fields }
}

const BLANK_SNAPSHOT: Snapshot = {
  scanned: true,
  version: '0.0.0',
  system: 'test',
  language: 'fr',
  keyboard: {},
  characters: [],
  shortcuts: [],
  autoFocus: [],
  autoFocusEnabled: true,
  wakesMinimized: true,
  startAtLogin: false,
  maximizeOnLaunch: true,
  shortTitles: true,
  paintPortraits: true,
  ungroupTaskbar: true,
  taskbarCombines: true,
  shareStats: true,
  authorization: { granted: true, listening: true, limited: false },
  onboarding: BLANK_ONBOARDING,
  config: { path: '/tmp/multifus.json', problem: null },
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
  walk: { enabled: false, banner: { corner: 'bottomRight', screen: null } },
  wheel: BLANK_WHEEL_SIZE,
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
  journal: []
}

export const snapshotOf = (fields: Partial<Snapshot> = {}) => {
  return { ...BLANK_SNAPSHOT, ...fields }
}

export const speakFrench = async () => {
  const { SOURCE_LANGUAGE, speak } = await import('@/lib/i18n')

  await speak(SOURCE_LANGUAGE)
}
