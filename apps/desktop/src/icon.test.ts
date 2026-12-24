/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { inflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'

const ICNS_FILE = join(
  import.meta.dirname,
  '..',
  'src-tauri',
  'icons',
  'icon.icns'
)

const BLOCK_HEADER_SIZE = 8

const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex')

const FOUR_BYTES = 4

const PNG_BODY_AT = 8

const HEADER_AT = {
  bitDepth: 8,
  colorType: 9,
  interlace: 12
} as const satisfies Record<string, number>

const ROW_FILTERS = {
  sub: 1,
  up: 2,
  average: 3,
  paeth: 4
} as const satisfies Record<string, number>

const ARGB_SIGNATURE = Buffer.from('ARGB', 'ascii')

const CHUNK_OVERHEAD = 12

const BYTE_MASK = 255

const OPAQUE = 255

const EIGHT_BITS = 8

const NO_INTERLACE = 0

const ARGB_CHANNELS = 4

const LITERAL_CEILING = 128

const RUN_BIAS = 125

type ColorLayout = Readonly<{
  type: number
  channels: number
  alphaAt: number | null
}>

const COLOR_LAYOUTS = [
  { type: 0, channels: 1, alphaAt: null },
  { type: 2, channels: 3, alphaAt: null },
  { type: 4, channels: 2, alphaAt: 1 },
  { type: 6, channels: 4, alphaAt: 3 }
] as const satisfies readonly ColorLayout[]

const DRAWN_SLOTS = 10

type Block = Readonly<{
  kind: string
  body: Buffer
}>

const blocksOf = (icns: Buffer) => {
  const found: Block[] = []
  let at = BLOCK_HEADER_SIZE

  while (at + BLOCK_HEADER_SIZE <= icns.length) {
    const size = icns.readUInt32BE(at + FOUR_BYTES)

    if (size < BLOCK_HEADER_SIZE) {
      break
    }

    found.push({
      kind: icns.toString('ascii', at, at + FOUR_BYTES),
      body: icns.subarray(at + BLOCK_HEADER_SIZE, at + size)
    })

    at += size
  }

  return found
}

const paethOf = (left: number, above: number, corner: number) => {
  const guess = left + above - corner
  const toLeft = Math.abs(guess - left)
  const toAbove = Math.abs(guess - above)
  const toCorner = Math.abs(guess - corner)

  if (toLeft <= toAbove && toLeft <= toCorner) {
    return left
  }

  return toAbove <= toCorner ? above : corner
}

type GuessParams = Readonly<{
  filter: number
  left: number
  above: number
  corner: number
}>

const guessOf = ({ filter, left, above, corner }: GuessParams) => {
  switch (filter) {
    case ROW_FILTERS.sub: {
      return left
    }
    case ROW_FILTERS.up: {
      return above
    }
    case ROW_FILTERS.average: {
      return Math.floor((left + above) / 2)
    }
    case ROW_FILTERS.paeth: {
      return paethOf(left, above, corner)
    }
    default: {
      return 0
    }
  }
}

type UnfilterParams = Readonly<{
  filtered: Buffer
  stride: number
  bytesPerPixel: number
}>

const unfiltered = ({ filtered, stride, bytesPerPixel }: UnfilterParams) => {
  const rows = filtered.length / (stride + 1)
  const raw = Buffer.alloc(rows * stride)

  for (let row = 0; row < rows; row += 1) {
    const filter = filtered.readUInt8(row * (stride + 1))
    const from = row * (stride + 1) + 1
    const to = row * stride

    for (let at = 0; at < stride; at += 1) {
      const value = filtered.readUInt8(from + at)
      const left =
        at >= bytesPerPixel ? raw.readUInt8(to + at - bytesPerPixel) : 0
      const above = row > 0 ? raw.readUInt8(to - stride + at) : 0
      const corner =
        row > 0 && at >= bytesPerPixel
          ? raw.readUInt8(to - stride + at - bytesPerPixel)
          : 0
      const guess = guessOf({ filter, left, above, corner })

      raw.writeUInt8((value + guess) & BYTE_MASK, to + at)
    }
  }

  return raw
}

const layoutOf = (colorType: number) => {
  const layout = COLOR_LAYOUTS.find(({ type }) => {
    return type === colorType
  })

  if (layout === undefined) {
    throw new Error(`no PNG color type is numbered ${colorType}`)
  }

  return layout
}

const clearPixelsOfPng = (png: Buffer) => {
  const parts: Buffer[] = []
  let width = 0
  let channels = 0
  let alphaAt: number | null = null
  let at = PNG_SIGNATURE.length

  while (at + CHUNK_OVERHEAD <= png.length) {
    const length = png.readUInt32BE(at)
    const kind = png.toString('ascii', at + FOUR_BYTES, at + PNG_BODY_AT)
    const body = png.subarray(at + PNG_BODY_AT, at + PNG_BODY_AT + length)

    if (kind === 'IHDR') {
      width = body.readUInt32BE(0)
      const layout = layoutOf(body.readUInt8(HEADER_AT.colorType))

      ;({ channels, alphaAt } = layout)

      expect(
        body[HEADER_AT.bitDepth],
        'the icon is drawn at eight bits a channel'
      ).toBe(EIGHT_BITS)
      expect(body[HEADER_AT.interlace], 'the icon is not interlaced').toBe(
        NO_INTERLACE
      )
    }

    if (kind === 'IDAT') {
      parts.push(body)
    }

    at += length + CHUNK_OVERHEAD
  }

  if (alphaAt === null) {
    return 0
  }

  const pixels = unfiltered({
    filtered: inflateSync(Buffer.concat(parts)),
    stride: width * channels,
    bytesPerPixel: channels
  })

  let clear = 0

  for (let step = alphaAt; step < pixels.length; step += channels) {
    if (pixels[step] !== OPAQUE) {
      clear += 1
    }
  }

  return clear
}

const runLengthDecoded = (packed: Buffer, wanted: number) => {
  const raw = Buffer.alloc(wanted)
  let read = 0
  let written = 0

  while (written < wanted && read < packed.length) {
    const control = packed.readUInt8(read)

    read += 1

    if (control < LITERAL_CEILING) {
      const span = control + 1

      packed.copy(raw, written, read, read + span)
      read += span
      written += span

      continue
    }

    raw.fill(packed.readUInt8(read), written, written + control - RUN_BIAS)
    written += control - RUN_BIAS
    read += 1
  }

  return raw
}

const clearPixelsOfArgb = (block: Buffer, pixels: number) => {
  const planes = runLengthDecoded(
    block.subarray(ARGB_SIGNATURE.length),
    pixels * ARGB_CHANNELS
  )

  let clear = 0

  for (let at = 0; at < pixels; at += 1) {
    if (planes[at] !== OPAQUE) {
      clear += 1
    }
  }

  return clear
}

const ARGB_SIDES = new Map(
  Object.entries({ ic04: 16, ic05: 32 } as const satisfies Record<
    string,
    number
  >)
)

const clearPixelsOf = ({ kind, body }: Block) => {
  if (body.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    return clearPixelsOfPng(body)
  }

  const side = ARGB_SIDES.get(kind)

  if (side === undefined) {
    throw new Error(`${kind} is neither a PNG nor a slot of a known side`)
  }

  return clearPixelsOfArgb(body, side * side)
}

describe('the macOS icon', () => {
  const slots = blocksOf(readFileSync(ICNS_FILE)).filter(({ kind }) => {
    return ARGB_SIDES.has(kind) || kind.startsWith('ic')
  })

  it('carries every slot draw:icon draws', () => {
    expect(slots).toHaveLength(DRAWN_SLOTS)
  })

  it('is opaque edge to edge, so macOS 26 keeps our plate over its grey one', () => {
    const leaky = slots
      .map((slot) => {
        return { kind: slot.kind, clear: clearPixelsOf(slot) }
      })
      .filter((slot) => {
        return slot.clear > 0
      })

    expect(leaky).toStrictEqual([])
  })
})
