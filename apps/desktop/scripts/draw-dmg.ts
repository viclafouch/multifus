import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { render } from 'takumi-js'
import {
  dataUrlOf,
  inkedWith,
  loadFonts,
  loadPalette,
  type Palette,
  RETRO_FONTS,
  TAGLINE,
  WORDMARK
} from '@multifus/retro/draw'
import CONFIG from '../src-tauri/tauri.conf.json' with { type: 'json' }
import { runCommand, TAURI_DIR } from './tauri.ts'

const { resolve } = createRequire(import.meta.url)

const CARVE = RETRO_FONTS.carve.name

const PLAIN = RETRO_FONTS.plain.name

const INSTRUCTION = `GLISSEZ ${WORDMARK} DANS APPLICATIONS`

const demandOf = (minimumSystemVersion: string) => {
  return `macOS ${minimumSystemVersion} ou plus récent`
}

const FINDER_ICON_SIZE = 128

const FINDER_LABEL_ROOM = 28

const SLOT_PADDING = 18

const TARGET_WIDTH = 2

const TARGET_RADIUS = 16

const ARROW_WIDTH = 112

const ARROW_HEIGHT = 30

const ARROW_HEAD = 22

const ARROW_WING = 12

const MARGIN = 52

const FRAME_INSET = 13

const FRAME_RADIUS = 10

const RULE_INSET = 18

const RULE_RADIUS = 6

const CREST_TOP = 40

const THREAD_TOP = 118

const THREAD_HEIGHT = 3

const INSTRUCTION_GAP = 24

type Plate = Readonly<{
  name: string
  ratio: number
}>

const PLATES = [
  { name: 'background.png', ratio: 1 },
  { name: 'background@2x.png', ratio: 2 }
] as const satisfies readonly Plate[]

const WEAR_ALPHA = {
  litCorner: 0.26,
  lowerFold: 0.3,
  farCorner: 0.42
} as const satisfies Record<string, number>

const BORDER_ALPHA = {
  frame: 0.62,
  rule: 0.3,
  target: 0.6
} as const satisfies Record<string, number>

const TEXT_ALPHA = {
  tagline: 0.76,
  demand: 0.62,
  instruction: 0.84
} as const satisfies Record<string, number>

const THREAD_ALPHA = {
  leaf: 0.5,
  band: 0.42,
  tail: 0.3
} as const satisfies Record<string, number>

const TARGET_FILL_ALPHA = 0.1

type Dmg = typeof CONFIG.bundle.macOS.dmg

const arrowUrl = (ink: Palette) => {
  const stem = ARROW_WIDTH - ARROW_HEAD
  const middle = ARROW_HEIGHT / 2
  const wing = stem - ARROW_WING / 2

  return dataUrlOf(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ARROW_WIDTH}" height="${ARROW_HEIGHT}" viewBox="0 0 ${ARROW_WIDTH} ${ARROW_HEIGHT}"><path d="M0 ${middle}H${stem}" stroke="${ink.leafLit}" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 11"/><path d="M${wing} ${middle - ARROW_WING}L${ARROW_WIDTH} ${middle}L${wing} ${middle + ARROW_WING}Z" fill="${ink.leafLit}"/></svg>`
  )
}

const layoutOf = (dmg: Dmg) => {
  const slotWidth = FINDER_ICON_SIZE + SLOT_PADDING * 2
  const slotHeight = FINDER_ICON_SIZE + FINDER_LABEL_ROOM + SLOT_PADDING * 2
  const slotTop = dmg.appPosition.y - FINDER_ICON_SIZE / 2 - SLOT_PADDING

  return {
    width: dmg.windowSize.width,
    height: dmg.windowSize.height,
    slotWidth,
    slotHeight,
    slotTop,
    slotBottom: slotTop + slotHeight,
    applicationsLeft: dmg.applicationFolderPosition.x - slotWidth / 2,
    arrowLeft:
      (dmg.appPosition.x + dmg.applicationFolderPosition.x) / 2 -
      ARROW_WIDTH / 2,
    arrowTop: dmg.appPosition.y - ARROW_HEIGHT / 2
  }
}

type Layout = ReturnType<typeof layoutOf>

const paperCss = (ink: Palette, layout: Layout) => {
  return `
    .sheet {
      position: relative;
      display: flex;
      width: ${layout.width}px;
      height: ${layout.height}px;
      background-color: ${ink.cream};
    }

    .wear {
      position: absolute;
      top: 0;
      left: 0;
      width: ${layout.width}px;
      height: ${layout.height}px;
      background-image: linear-gradient(159deg, ${inkedWith(ink.khaki, WEAR_ALPHA.litCorner)} 0%, ${inkedWith(ink.cream, 0)} 26%, ${inkedWith(ink.cream, 0)} 58%, ${inkedWith(ink.khaki, WEAR_ALPHA.lowerFold)} 84%, ${inkedWith(ink.band, WEAR_ALPHA.farCorner)} 100%);
    }

    .frame {
      position: absolute;
      top: ${FRAME_INSET}px;
      left: ${FRAME_INSET}px;
      width: ${layout.width - FRAME_INSET * 2}px;
      height: ${layout.height - FRAME_INSET * 2}px;
      border: 1px solid ${inkedWith(ink.band, BORDER_ALPHA.frame)};
      border-radius: ${FRAME_RADIUS}px;
    }

    .rule {
      position: absolute;
      top: ${RULE_INSET}px;
      left: ${RULE_INSET}px;
      width: ${layout.width - RULE_INSET * 2}px;
      height: ${layout.height - RULE_INSET * 2}px;
      border: 1px solid ${inkedWith(ink.band, BORDER_ALPHA.rule)};
      border-radius: ${RULE_RADIUS}px;
    }
  `
}

const crestCss = (ink: Palette, layout: Layout) => {
  return `
    .crest {
      position: absolute;
      top: ${CREST_TOP}px;
      left: ${MARGIN}px;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      width: ${layout.width - MARGIN * 2}px;
    }

    .titles {
      display: flex;
      flex-direction: column;
    }

    .wordmark {
      display: flex;
      font-family: '${CARVE}';
      font-size: 44px;
      line-height: 0.9;
      letter-spacing: 0.15em;
      color: ${ink.iron};
    }

    .tagline {
      display: flex;
      margin-top: 7px;
      font-family: '${PLAIN}';
      font-size: 13px;
      color: ${inkedWith(ink.slate, TEXT_ALPHA.tagline)};
    }

    .demand {
      display: flex;
      margin-bottom: 3px;
      font-family: '${PLAIN}';
      font-size: 12px;
      color: ${inkedWith(ink.slate, TEXT_ALPHA.demand)};
    }

    .thread {
      position: absolute;
      top: ${THREAD_TOP}px;
      left: ${MARGIN}px;
      width: ${layout.width - MARGIN * 2}px;
      height: ${THREAD_HEIGHT}px;
      border-radius: ${THREAD_HEIGHT}px;
      background-image: linear-gradient(90deg, ${ink.leafLit} 0%, ${inkedWith(ink.leaf, THREAD_ALPHA.leaf)} 22%, ${inkedWith(ink.band, THREAD_ALPHA.band)} 48%, ${inkedWith(ink.band, THREAD_ALPHA.tail)} 100%);
    }
  `
}

const stageCss = (ink: Palette, layout: Layout) => {
  return `
    .target {
      position: absolute;
      top: ${layout.slotTop}px;
      left: ${layout.applicationsLeft}px;
      width: ${layout.slotWidth}px;
      height: ${layout.slotHeight}px;
      border: ${TARGET_WIDTH}px dashed ${inkedWith(ink.leafLit, BORDER_ALPHA.target)};
      border-radius: ${TARGET_RADIUS}px;
      background-color: ${inkedWith(ink.band, TARGET_FILL_ALPHA)};
    }

    .arrow {
      position: absolute;
      top: ${layout.arrowTop}px;
      left: ${layout.arrowLeft}px;
      width: ${ARROW_WIDTH}px;
      height: ${ARROW_HEIGHT}px;
    }

    .instruction {
      position: absolute;
      top: ${layout.slotBottom + INSTRUCTION_GAP}px;
      left: 0;
      display: flex;
      justify-content: center;
      width: ${layout.width}px;
      font-family: '${CARVE}';
      font-size: 19px;
      letter-spacing: 0.22em;
      color: ${inkedWith(ink.slate, TEXT_ALPHA.instruction)};
    }
  `
}

const styleSheetOf = (ink: Palette, layout: Layout) => {
  return [
    paperCss(ink, layout),
    crestCss(ink, layout),
    stageCss(ink, layout)
  ].join('')
}

type BodyHtmlParams = Readonly<{
  ink: Palette
  demand: string
}>

const bodyHtml = ({ ink, demand }: BodyHtmlParams) => {
  return `
    <div class="sheet">
      <div class="wear"></div>
      <div class="frame"></div>
      <div class="rule"></div>
      <div class="crest">
        <div class="titles">
          <div class="wordmark">${WORDMARK}</div>
          <div class="tagline">${TAGLINE}</div>
        </div>
        <div class="demand">${demand}</div>
      </div>
      <div class="thread"></div>
      <div class="target"></div>
      <img class="arrow" src="${arrowUrl(ink)}" />
      <div class="instruction">${INSTRUCTION}</div>
    </div>
  `
}

type PlatesOfParams = Readonly<{
  stageDir: string
  html: string
  css: string
  layout: Layout
  fonts: Awaited<ReturnType<typeof loadFonts>>
}>

const platesOf = async ({
  stageDir,
  html,
  css,
  layout,
  fonts
}: PlatesOfParams) => {
  return Promise.all(
    PLATES.map(async ({ name, ratio }) => {
      const drawn = await render(html, {
        width: layout.width * ratio,
        height: layout.height * ratio,
        format: 'png',
        devicePixelRatio: ratio,
        fonts,
        css
      })

      const file = path.join(stageDir, name)

      await writeFile(file, drawn)

      return file
    })
  )
}

const drawBackground = async () => {
  const [ink, fonts] = await Promise.all([
    loadPalette(resolve),
    loadFonts(resolve)
  ])

  const { dmg, minimumSystemVersion } = CONFIG.bundle.macOS
  const layout = layoutOf(dmg)
  const background = path.join(TAURI_DIR, dmg.background)
  const stageDir = await mkdtemp(path.join(tmpdir(), 'multifus-dmg-'))

  try {
    const plates = await platesOf({
      stageDir,
      html: bodyHtml({ ink, demand: demandOf(minimumSystemVersion) }),
      css: styleSheetOf(ink, layout),
      layout,
      fonts
    })

    await mkdir(path.dirname(background), { recursive: true })
    runCommand('tiffutil', ['-cathidpicheck', ...plates, '-out', background])
  } finally {
    await rm(stageDir, { recursive: true, force: true })
  }

  return { background, layout }
}

if (process.platform !== 'darwin') {
  throw new Error(
    'tiffutil draws the DMG background, and only macOS carries it'
  )
}

const { background, layout } = await drawBackground()

process.stdout.write(
  `${path.relative(TAURI_DIR, background)} drawn at ${layout.width}x${layout.height}, and at twice that\n`
)
