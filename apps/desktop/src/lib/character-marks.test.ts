import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks'
import type { Snapshot } from '@/@types/snapshot'
import { characterMarks } from '@/lib/character-marks'
import { ignore } from '@/lib/utils'
import { snapshotOf } from '@/test-doubles'

type Invoked = {
  readonly command: string
  readonly payload: unknown
}

const listenIPC = () => {
  const invoked: Invoked[] = []

  mockIPC((command, payload) => {
    invoked.push({ command, payload })

    return snapshotOf()
  })

  return invoked
}

const settled = async (invoked: readonly Invoked[], count: number) => {
  await vi.waitFor(() => {
    expect(invoked).toHaveLength(count)
  })
}

describe('the moves of a character', () => {
  afterEach(() => {
    clearMocks()
  })

  it('gives its gender to the named character', async () => {
    const invoked = listenIPC()
    const run = vi.fn<(action: Promise<Snapshot>) => void>()

    characterMarks({ run }).handleSetGender('Kanpaï', 'female')
    await settled(invoked, 1)

    expect(invoked).toStrictEqual([
      {
        command: 'set_gender',
        payload: { nickname: 'Kanpaï', gender: 'female' }
      }
    ])
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('gives its class, under the name Rust expects', async () => {
    const invoked = listenIPC()

    characterMarks({ run: ignore }).handleSetClass('Kanpaï', 'iop')
    await settled(invoked, 1)

    expect(invoked).toStrictEqual([
      { command: 'set_class', payload: { nickname: 'Kanpaï', class: 'iop' } }
    ])
  })

  it('gives its color, and takes it away when it is null', async () => {
    const invoked = listenIPC()
    const marks = characterMarks({ run: ignore })

    marks.handleSetColor('Kanpaï', 'red')
    marks.handleSetColor('Kanpaï', null)
    await settled(invoked, 2)

    expect(invoked).toStrictEqual([
      { command: 'set_color', payload: { nickname: 'Kanpaï', color: 'red' } },
      { command: 'set_color', payload: { nickname: 'Kanpaï', color: null } }
    ])
  })

  it('removes the named character from the roster', async () => {
    const invoked = listenIPC()
    const run = vi.fn<(action: Promise<Snapshot>) => void>()

    characterMarks({ run }).handleRemove('Kanpaï')
    await settled(invoked, 1)

    expect(invoked).toStrictEqual([
      { command: 'remove_character', payload: { nickname: 'Kanpaï' } }
    ])
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('sets a portrait in two steps, the class then the gender', async () => {
    const invoked = listenIPC()
    const run = vi.fn<(action: Promise<Snapshot>) => void>()

    characterMarks({ run }).handleSetPortrait('Kanpaï', {
      class: 'sadida',
      gender: 'female'
    })
    await settled(invoked, 2)

    expect(
      invoked.map((call) => {
        return call.command
      })
    ).toStrictEqual(['set_class', 'set_gender'])
    expect(run).toHaveBeenCalledTimes(1)
  })
})
