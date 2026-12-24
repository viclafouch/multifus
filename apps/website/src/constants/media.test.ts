import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import type { Size } from '@/@types/media'
import { ANKAMA_SOURCE_IDS, ANKAMA_SOURCES } from '@/constants/ankama'
import { BAN_DECOR, PAGE_DECORS } from '@/constants/decors'
import { LANGUAGES } from '@/constants/languages'
import { LOOPS, PEEK_SIZE, PEEKS } from '@/constants/loops'
import { PAGE_IDS } from '@/constants/pages'
import {
  SYSTEM_SHOTS,
  TASKBAR_SPLIT_SHOT,
  TASKBAR_STACKED_SHOT
} from '@/constants/shots'
import { PAGE_SUMMONS } from '@/constants/summons'
import { SYSTEM_IDS } from '@/constants/systems'
import { TRAILER } from '@/constants/trailer'

const SERVED_FROM = '/@fs'

const RIFF_CHUNK = 12
const FOURCC_LENGTH = 4
const VP8_DIMENSIONS = 26
const VP8_FIELD = 2
const VP8X_DIMENSIONS = 24
const VP8X_FIELD = 3
const FOURTEEN_BITS = 0b11_1111_1111_1111

const AVC1_DIMENSIONS = 28
const AVC1_FIELD = 2

const webpSizeOf = (bytes: Buffer): Size => {
  const chunk = bytes.toString('ascii', RIFF_CHUNK, RIFF_CHUNK + FOURCC_LENGTH)

  if (chunk === 'VP8X') {
    return {
      width: bytes.readUIntLE(VP8X_DIMENSIONS, VP8X_FIELD) + 1,
      height: bytes.readUIntLE(VP8X_DIMENSIONS + VP8X_FIELD, VP8X_FIELD) + 1
    }
  }

  return {
    width: bytes.readUInt16LE(VP8_DIMENSIONS) & FOURTEEN_BITS,
    height: bytes.readUInt16LE(VP8_DIMENSIONS + VP8_FIELD) & FOURTEEN_BITS
  }
}

const mp4SizeOf = (bytes: Buffer): Size => {
  const stsd = bytes.indexOf('stsd', 0, 'ascii')
  const avc1 = bytes.indexOf('avc1', stsd, 'ascii')

  return {
    width: bytes.readUInt16BE(avc1 + AVC1_DIMENSIONS),
    height: bytes.readUInt16BE(avc1 + AVC1_DIMENSIONS + AVC1_FIELD)
  }
}

const sizeOnDisk = async (served: string) => {
  const bytes = await readFile(
    fileURLToPath(`file://${served.replace(SERVED_FROM, '')}`)
  )

  return served.endsWith('.mp4') ? mp4SizeOf(bytes) : webpSizeOf(bytes)
}

type SizeOfParams = Readonly<{ src: string }> & Size

const sizeOf = ({ src, width, height }: SizeOfParams) => {
  return [src, { width, height }] as const
}

const SYSTEM_SHOTS_SHOWN = SYSTEM_IDS.flatMap((system) => {
  return LANGUAGES.flatMap((language) => {
    const { full, small } = SYSTEM_SHOTS[system][language]

    return [full, small]
  })
})

const DECORS_SHOWN = PAGE_IDS.flatMap((page) => {
  const decor = PAGE_DECORS[page]

  return decor === null ? [] : [decor.wide, decor.upright]
})

const SUMMONS_SHOWN = PAGE_IDS.flatMap((page) => {
  const summons = PAGE_SUMMONS[page]

  return summons === null ? [] : [summons.decor]
})

const SOURCES_SHOWN = ANKAMA_SOURCE_IDS.map((source) => {
  return ANKAMA_SOURCES[source].shot
})

const LOOPS_SHOWN = Object.values(LOOPS)

const POSTERS_SHOWN = [
  ...LOOPS_SHOWN.map(({ poster }) => {
    return poster
  }),
  ...Object.values(TRAILER.posters)
].flatMap(({ full, small }) => {
  return [full, small]
})

const everySizeDeclared = () => {
  const shots = [
    TASKBAR_STACKED_SHOT,
    TASKBAR_SPLIT_SHOT,
    BAN_DECOR.small,
    ...SYSTEM_SHOTS_SHOWN,
    ...DECORS_SHOWN,
    ...SUMMONS_SHOWN,
    ...SOURCES_SHOWN,
    ...POSTERS_SHOWN
  ].map(sizeOf)

  const loops = LOOPS_SHOWN.map(({ source, size }) => {
    return [source, size] as const
  })

  const peeks = Object.values(PEEKS).map((peek) => {
    return [peek, PEEK_SIZE] as const
  })

  return [...new Map<string, Size>([...shots, ...loops, ...peeks])]
}

const DECLARED = everySizeDeclared()

const DECLARED_COUNT = 68

describe('the sizes the pages reserve', () => {
  it('finds every decor, screenshot, poster, peek and loop', () => {
    expect(DECLARED).toHaveLength(DECLARED_COUNT)
  })

  it.each(DECLARED)('matches the file behind %s', async (served, size) => {
    expect(await sizeOnDisk(served)).toStrictEqual(size)
  })
})
