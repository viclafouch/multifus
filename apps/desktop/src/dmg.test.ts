/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import CONFIG from '../src-tauri/tauri.conf.json'

const TAURI_DIR = join(import.meta.dirname, '..', 'src-tauri')

const IMAGE_WIDTH_TAG = 256

const IMAGE_LENGTH_TAG = 257

const SHORT_TYPE = 3

const ENTRY_SIZE = 12

const ENTRY_VALUE_AT = 8

const FIRST_DIRECTORY_AT = 4

const LITTLE_ENDIAN_MARK = 'II'

type Size = Readonly<{
  width: number
  height: number
}>

const sizesOf = (file: string): Size[] => {
  const bytes = readFileSync(file)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const isLittleEndian = bytes.toString('ascii', 0, 2) === LITTLE_ENDIAN_MARK
  const sizes: Size[] = []
  let at = view.getUint32(FIRST_DIRECTORY_AT, isLittleEndian)

  while (at !== 0) {
    const entries = view.getUint16(at, isLittleEndian)
    const tagged = new Map<number, number>()

    for (let rank = 0; rank < entries; rank += 1) {
      const entry = at + 2 + rank * ENTRY_SIZE
      const tag = view.getUint16(entry, isLittleEndian)
      const type = view.getUint16(entry + 2, isLittleEndian)

      tagged.set(
        tag,
        type === SHORT_TYPE
          ? view.getUint16(entry + ENTRY_VALUE_AT, isLittleEndian)
          : view.getUint32(entry + ENTRY_VALUE_AT, isLittleEndian)
      )
    }

    sizes.push({
      width: tagged.get(IMAGE_WIDTH_TAG) ?? 0,
      height: tagged.get(IMAGE_LENGTH_TAG) ?? 0
    })

    at = view.getUint32(at + 2 + entries * ENTRY_SIZE, isLittleEndian)
  }

  return sizes
}

describe('the background of the DMG', () => {
  it('measures the window that tauri.conf.json asks for, at one and two times', () => {
    const { dmg } = CONFIG.bundle.macOS
    const { width, height } = dmg.windowSize

    expect(sizesOf(join(TAURI_DIR, dmg.background))).toStrictEqual([
      { width, height },
      { width: width * 2, height: height * 2 }
    ])
  })
})
