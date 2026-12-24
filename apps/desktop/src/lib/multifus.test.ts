import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { InvokeArgs } from '@tauri-apps/api/core'
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks'
import BANNER_SOURCE from '../../src-tauri/src/app/banner.rs?raw'
import COMMANDS_SOURCE from '../../src-tauri/src/app/commands.rs?raw'
import RUNE_TABLE_SOURCE from '../../src-tauri/src/app/rune_table.rs?raw'
import RUNTIME_SOURCE from '../../src-tauri/src/app/runtime.rs?raw'
import WHEEL_SOURCE from '../../src-tauri/src/app/wheel.rs?raw'
import HANDLER_SOURCE from '../../src-tauri/src/lib.rs?raw'

const multifus = await import('@/lib/multifus')

declare global {
  // oxlint-disable-next-line consistent-type-definitions -- a global augmentation only takes an interface
  interface Window {
    readonly __TAURI_INTERNALS__: {
      readonly runCallback: (id: number, payload: unknown) => void
    }
  }
}

type Invoked = {
  readonly command: string
  readonly payload: Record<string, unknown>
}

const invoked: Invoked[] = []

const recordOf = (payload?: InvokeArgs): Record<string, unknown> => {
  if (payload === undefined || Array.isArray(payload)) {
    return {}
  }

  return Object.fromEntries(Object.entries(payload))
}

const listenIPC = () => {
  mockIPC((command, payload) => {
    invoked.push({ command, payload: recordOf(payload) })

    return null
  })
}

const LISTEN_COMMAND = 'plugin:event|listen'

const listenedEvent = () => {
  const last = invoked.at(-1)

  if (last?.command !== LISTEN_COMMAND) {
    throw new Error('the last command opens no listening')
  }

  return last.payload.event
}

const listenedHandler = () => {
  const handler = invoked.at(-1)?.payload.handler

  if (typeof handler !== 'number') {
    throw new TypeError('the plugin returned no listening id')
  }

  return handler
}

const COMMAND_PATTERN =
  /#\[tauri::command(?:\([^)]*\))?\]\s*pub fn (\w+)\(([^)]*)\)/gu

const INJECTED_PARAMETERS = ['app', 'window']

const TYPE_ANNOTATION = /:.*$/su

const RAW_IDENTIFIER = /^r#/u

const parametersOf = (signature: string) => {
  return signature
    .split(',')
    .map((parameter) => {
      return parameter
        .replace(TYPE_ANNOTATION, '')
        .trim()
        .replace(RAW_IDENTIFIER, '')
    })
    .filter((name) => {
      return name.length > 0 && !INJECTED_PARAMETERS.includes(name)
    })
}

const RUST_COMMANDS = new Map(
  [...COMMANDS_SOURCE.matchAll(COMMAND_PATTERN)].map(
    ([, name = '', signature = '']): [string, readonly string[]] => {
      return [name, parametersOf(signature)]
    }
  )
)

const UNKNOWN_COMMAND = ['commands.rs n’expose pas cette commande']

const parametersOfCommand = (command: string) => {
  return RUST_COMMANDS.get(command) ?? UNKNOWN_COMMAND
}

const REGISTERED_COMMANDS = [
  ...HANDLER_SOURCE.matchAll(/app::commands::(\w+)/gu)
].map(([, name = '']) => {
  return name
})

const rustConstant = (source: string, name: string) => {
  const found = new RegExp(`const ${name}: &str = "([^"]+)"`, 'u').exec(source)

  return found?.[1] ?? null
}

const snakeCase = (name: string) => {
  return name.replaceAll(/[A-Z]/gu, (letter) => {
    return `_${letter.toLowerCase()}`
  })
}

const alphabetically = (left: string, right: string) => {
  return left.localeCompare(right)
}

const sorted = (names: readonly string[]) => {
  return names.toSorted(alphabetically)
}

type Bridge = typeof multifus

type CommandName = Exclude<keyof Bridge, `on${Capitalize<string>}`>

type Arguments = {
  readonly [Name in CommandName]: Parameters<Bridge[Name]>
}

type Commands = {
  readonly [Name in CommandName]: (
    ...given: Arguments[Name]
  ) => ReturnType<Bridge[Name]>
}

const commands: Commands = multifus

const callOf = <Name extends CommandName>(
  name: Name,
  ...given: Arguments[Name]
) => {
  return {
    name,
    run: () => {
      return commands[name](...given)
    }
  }
}

type Call = ReturnType<typeof callOf>

const NICKNAME = 'Alpha'

const WHEEL_DIAMETER = 560

const DEMO_COUNT = 6

const TABLE_WIDTH = 480

const TRANSPARENCY = 40

const TABLE_RATIO = 2.025

const MOVE = { x: 12, y: -4 }

const CALLS = [
  callOf('snapshot'),
  callOf('windowPainted'),
  callOf('language'),
  callOf('setLanguage', 'en'),
  callOf('requestAuthorization'),
  callOf('checkHealth'),
  callOf('openSystemPage', 'authorization'),
  callOf('finishOnboarding'),
  callOf('restartOnboarding'),
  callOf('setGender', NICKNAME, 'male'),
  callOf('setClass', NICKNAME, 'iop'),
  callOf('setColor', NICKNAME, 'sky'),
  callOf('toggleExcluded', NICKNAME),
  callOf('setMain', NICKNAME, true),
  callOf('setGenderExcluded', 'female', true),
  callOf('reorder', [NICKNAME]),
  callOf('removeCharacter', NICKNAME),
  callOf('suspendShortcuts'),
  callOf('resumeShortcuts'),
  callOf('setShortcut', 'next', 'Control+Shift+Right'),
  callOf('setCharacterShortcut', NICKNAME, 'F1'),
  callOf('resetShortcuts'),
  callOf('setAutoFocus', 'combat', true),
  callOf('setAutoFocusEnabled', true),
  callOf('setWalkEnabled', true),
  callOf('setBannerCorner', 'topLeft'),
  callOf('setBannerScreen', null),
  callOf('bannerScreens'),
  callOf('bannerStep'),
  callOf('setWheelDiameter', WHEEL_DIAMETER),
  callOf('setLoopSeen', 'wheel'),
  callOf('previewWheel', DEMO_COUNT),
  callOf('wheelDisplay'),
  callOf('wheelStep'),
  callOf('wheelWiped', 1),
  callOf('setRuneTableWidth', TABLE_WIDTH),
  callOf('sizeRuneTable', TABLE_WIDTH),
  callOf('fadeRuneTable', TRANSPARENCY),
  callOf('setRuneTableTransparency', TRANSPARENCY),
  callOf('runeTableLook'),
  callOf('setRuneTableEverywhere', true),
  callOf('previewRuneTable'),
  callOf('closeRuneTable'),
  callOf('moveRuneTable', MOVE.x, MOVE.y),
  callOf('runeTableSettled'),
  callOf('recallRuneTable'),
  callOf('runeTableMeasured', TABLE_RATIO),
  callOf('note'),
  callOf('writeNote', { type: 'doc', content: [] }),
  callOf('closeNotes'),
  callOf('notesTakeKeyboard'),
  callOf('setWakesMinimized', false),
  callOf('setStartAtLogin', true),
  callOf('setMaximizeOnLaunch', true),
  callOf('setShareStats', true),
  callOf('maximizeAllClients'),
  callOf('clients'),
  callOf('watchClients', true),
  callOf('setShortTitles', true),
  callOf('setPaintPortraits', false),
  callOf('setUngroupTaskbar', true),
  callOf('setRelayed', NICKNAME, false),
  callOf('setSendBody', true),
  callOf('pairRelay', '123456:jeton'),
  callOf('setRelayActive', true),
  callOf('testRelay'),
  callOf('unpairRelay'),
  callOf('openRelayLink', 'botFather'),
  callOf('reset'),
  callOf('checkUpdate'),
  callOf('dismissConfigProblem'),
  callOf('dismissReleaseNotice'),
  callOf('openReleaseNotes'),
  callOf('dismissCheckNotice'),
  callOf('screenStopped', 'Cannot read properties of undefined'),
  callOf('revealJournal'),
  callOf('revealConfig'),
  callOf('revealQuarantinedConfig'),
  callOf('openAboutLink', 'source')
]

const LISTENERS = [
  'onSnapshot',
  'onNavigate',
  'onBannerStep',
  'onClients',
  'onWheelStep',
  'onWheelAim',
  'onWheelWipe',
  'onRuneTableLook'
]

const lastCall = async (call: Call) => {
  await call.run()

  const last = invoked.at(-1)

  if (last === undefined) {
    throw new Error(`${call.name} n’appelle aucune commande`)
  }

  return last
}

describe('the bridge to Rust', () => {
  beforeEach(() => {
    invoked.length = 0
    listenIPC()
  })

  afterEach(() => {
    clearMocks()
  })

  it('covers every function of the module', () => {
    const covered = CALLS.map((call) => {
      return call.name
    })

    expect(sorted([...covered, ...LISTENERS])).toStrictEqual(
      sorted(Object.keys(multifus))
    )
  })

  it.each(CALLS)(
    '$name calls a command Rust exposes, with its arguments',
    async (call) => {
      const { command, payload } = await lastCall(call)

      expect(sorted(Object.keys(payload).map(snakeCase))).toStrictEqual(
        sorted(parametersOfCommand(command))
      )
    }
  )

  it.each(CALLS)('$name calls a command lib.rs registers', async (call) => {
    const { command } = await lastCall(call)

    expect(REGISTERED_COMMANDS).toContain(command)
  })

  it('forgets no registered command', async () => {
    await Promise.all(
      CALLS.map((call) => {
        return call.run()
      })
    )

    const called = invoked.map(({ command }) => {
      return command
    })

    expect(sorted(REGISTERED_COMMANDS)).toStrictEqual(sorted(called))
  })

  it('listens to the snapshots on the channel runtime.rs emits', async () => {
    await multifus.onSnapshot(() => {})

    expect(listenedEvent()).toBe(rustConstant(RUNTIME_SOURCE, 'SNAPSHOT_EVENT'))
  })

  it('listens to the navigation on the channel the taskbar emits', async () => {
    await multifus.onNavigate(() => {})

    expect(listenedEvent()).toBe(rustConstant(RUNTIME_SOURCE, 'NAVIGATE_EVENT'))
  })

  it('listens to the banner on the channel banner.rs emits', async () => {
    await multifus.onBannerStep(() => {})

    expect(listenedEvent()).toBe(rustConstant(BANNER_SOURCE, 'STEP_EVENT'))
  })

  it('listens to the wheel on the channel wheel.rs emits', async () => {
    await multifus.onWheelStep(() => {})

    expect(listenedEvent()).toBe(rustConstant(WHEEL_SOURCE, 'STEP_EVENT'))
  })

  it('listens to the aimed slice on the channel the wheel thread emits', async () => {
    await multifus.onWheelAim(() => {})

    expect(listenedEvent()).toBe(rustConstant(WHEEL_SOURCE, 'AIM_EVENT'))
  })

  it('listens to the wiping of the wheel on the channel wheel.rs emits', async () => {
    await multifus.onWheelWipe(() => {})

    expect(listenedEvent()).toBe(rustConstant(WHEEL_SOURCE, 'WIPE_EVENT'))
  })

  it('listens to the veil of the table on the channel rune_table.rs emits', async () => {
    await multifus.onRuneTableLook(() => {})

    expect(listenedEvent()).toBe(rustConstant(RUNE_TABLE_SOURCE, 'LOOK_EVENT'))
  })

  it('listens to the count of the clients on the channel the loop emits', async () => {
    await multifus.onClients(() => {})

    expect(listenedEvent()).toBe(rustConstant(RUNTIME_SOURCE, 'CLIENTS_EVENT'))
  })

  it('gives the window what the channel carries, and nothing else', async () => {
    const heard: unknown[] = []

    await multifus.onSnapshot((snapshot) => {
      heard.push(snapshot)
    })

    const handler = listenedHandler()

    window.__TAURI_INTERNALS__.runCallback(handler, {
      event: 'multifus://snapshot',
      id: 1,
      payload: { version: '0.1.0' }
    })

    expect(heard).toStrictEqual([{ version: '0.1.0' }])
  })
})
