import { Buffer } from 'node:buffer'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'
import { render } from 'takumi-js'
import {
  inkedWith,
  loadFonts,
  limelightOf,
  loadPalette,
  type Palette,
  RETRO_FONTS,
  threadOf,
  WORDMARK
} from '@multifus/retro/draw'
import CONFIG from '../src-tauri/tauri.conf.json' with { type: 'json' }
import { TAURI_DIR } from './tauri.ts'

const { resolve } = createRequire(import.meta.url)

const APP_ICON = path.join(TAURI_DIR, 'icons', '128x128@2x.png')

const DECOR = '@multifus/ankama/images/village.webp'

const CARVE = RETRO_FONTS.carve.name

const SIDEBAR_WIDTH = 164

const SIDEBAR_HEIGHT = 314

const THREAD_HEIGHT = 3

const FRAME_INSET = 8

const FRAME_RADIUS = 6

const BADGE_SIZE = 36

const SIDEBAR_PADDING = 22

const BMP_HEADER_SIZE = 54

const BMP_INFO_SIZE = 40

const BMP_PLANES = 1

const BMP_DEPTH = 24

const BMP_CHANNELS = 3

const BMP_ROW_ALIGNMENT = 4

const RGBA_CHANNELS = 4

const BMP_FIELD_AT = {
  fileSize: 2,
  pixels: 10,
  infoSize: 14,
  width: 18,
  height: 22,
  planes: 26,
  depth: 28,
  bodySize: 34
} as const satisfies Record<string, number>

const FLOOR_ALPHA = {
  top: 0.55,
  scene: 0.18,
  middle: 0.3,
  badge: 0.9,
  bottom: 0.98
} as const satisfies Record<string, number>

const FRAME_ALPHA = 0.3

type BmpOfParams = Readonly<{
  pixels: Buffer
  width: number
  height: number
}>

const bmpOf = ({ pixels, width, height }: BmpOfParams) => {
  const stride =
    Math.ceil((width * BMP_CHANNELS) / BMP_ROW_ALIGNMENT) * BMP_ROW_ALIGNMENT
  const body = Buffer.alloc(stride * height)

  for (let row = 0; row < height; row += 1) {
    const read = row * width * RGBA_CHANNELS
    const write = (height - 1 - row) * stride

    for (let column = 0; column < width; column += 1) {
      const from = read + column * RGBA_CHANNELS
      const to = write + column * BMP_CHANNELS

      body.writeUInt8(pixels.readUInt8(from + 2), to)
      body.writeUInt8(pixels.readUInt8(from + 1), to + 1)
      body.writeUInt8(pixels.readUInt8(from), to + 2)
    }
  }

  const header = Buffer.alloc(BMP_HEADER_SIZE)

  header.write('BM', 0, 'ascii')
  header.writeUInt32LE(BMP_HEADER_SIZE + body.length, BMP_FIELD_AT.fileSize)
  header.writeUInt32LE(BMP_HEADER_SIZE, BMP_FIELD_AT.pixels)
  header.writeUInt32LE(BMP_INFO_SIZE, BMP_FIELD_AT.infoSize)
  header.writeInt32LE(width, BMP_FIELD_AT.width)
  header.writeInt32LE(height, BMP_FIELD_AT.height)
  header.writeUInt16LE(BMP_PLANES, BMP_FIELD_AT.planes)
  header.writeUInt16LE(BMP_DEPTH, BMP_FIELD_AT.depth)
  header.writeUInt32LE(body.length, BMP_FIELD_AT.bodySize)

  return Buffer.concat([header, body])
}

const sidebarCss = (ink: Palette) => {
  return `
    .sheet {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      width: ${SIDEBAR_WIDTH}px;
      height: ${SIDEBAR_HEIGHT}px;
      padding: ${SIDEBAR_PADDING}px;
      background-color: ${ink.iron};
    }

    .layer {
      position: absolute;
      top: 0;
      left: 0;
      width: ${SIDEBAR_WIDTH}px;
      height: ${SIDEBAR_HEIGHT}px;
    }

    .decor {
      object-fit: cover;
      filter: saturate(0.88);
    }

    .floor {
      background-image: linear-gradient(180deg, ${inkedWith(ink.iron, FLOOR_ALPHA.top)} 0%, ${inkedWith(ink.iron, FLOOR_ALPHA.scene)} 22%, ${inkedWith(ink.iron, FLOOR_ALPHA.middle)} 46%, ${inkedWith(ink.iron, FLOOR_ALPHA.badge)} 72%, ${inkedWith(ink.iron, FLOOR_ALPHA.bottom)} 100%);
    }

    .frame {
      position: absolute;
      top: ${FRAME_INSET}px;
      left: ${FRAME_INSET}px;
      width: ${SIDEBAR_WIDTH - FRAME_INSET * 2}px;
      height: ${SIDEBAR_HEIGHT - FRAME_INSET * 2}px;
      border: 1px solid ${inkedWith(ink.band, FRAME_ALPHA)};
      border-radius: ${FRAME_RADIUS}px;
    }

    .badge {
      position: relative;
      width: ${BADGE_SIZE}px;
      height: ${BADGE_SIZE}px;
    }

    .wordmark {
      position: relative;
      display: flex;
      margin-top: 14px;
      font-family: '${CARVE}';
      font-size: 34px;
      line-height: 0.9;
      letter-spacing: 0.02em;
      color: ${ink.cream};
      text-shadow: ${limelightOf(ink.iron)};
    }

    .thread {
      position: relative;
      margin-top: 12px;
      width: 72px;
      height: ${THREAD_HEIGHT}px;
      border-radius: ${THREAD_HEIGHT}px;
      background-image: ${threadOf(ink)};
    }
  `
}

type SidebarHtmlParams = Readonly<{
  badge: string
  decor: string
}>

const sidebarHtml = ({ badge, decor }: SidebarHtmlParams) => {
  return `
    <div class="sheet">
      <img class="layer decor" src="${decor}" />
      <div class="layer floor"></div>
      <div class="frame"></div>
      <img class="badge" src="${badge}" />
      <div class="wordmark">${WORDMARK}</div>
      <div class="thread"></div>
    </div>
  `
}

type PlateOfParams = Readonly<{
  file: string
  html: string
  css: string
  width: number
  height: number
  fonts: Awaited<ReturnType<typeof loadFonts>>
}>

const plateOf = async ({
  file,
  html,
  css,
  width,
  height,
  fonts
}: PlateOfParams) => {
  const pixels = await render(html, {
    width,
    height,
    format: 'raw',
    fonts,
    css
  })

  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, bmpOf({ pixels: Buffer.from(pixels), width, height }))
}

const drawSidebar = async () => {
  const [ink, icon, scene, fonts] = await Promise.all([
    loadPalette(resolve),
    readFile(APP_ICON),
    readFile(resolve(DECOR)),
    loadFonts(resolve)
  ])

  const { sidebarImage } = CONFIG.bundle.windows.nsis
  const badge = `data:image/png;base64,${icon.toString('base64')}`
  const decor = `data:image/webp;base64,${scene.toString('base64')}`

  await plateOf({
    file: path.join(TAURI_DIR, sidebarImage),
    html: sidebarHtml({ badge, decor }),
    css: sidebarCss(ink),
    width: SIDEBAR_WIDTH,
    height: SIDEBAR_HEIGHT,
    fonts
  })

  return sidebarImage
}

const drawn = await drawSidebar()

process.stdout.write(`${drawn} drawn at ${SIDEBAR_WIDTH}x${SIDEBAR_HEIGHT}\n`)
