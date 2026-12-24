/// <reference types="node" />
import { readFile } from 'node:fs/promises'

export const WORDMARK = 'MULTIFUS'

export const TAGLINE = 'Gestionnaire de fenêtres pour Dofus Retro'

type RetroFont = Readonly<{
  name: string
  file: string
}>

export const RETRO_FONTS = {
  carve: {
    name: 'Bebas Neue',
    file: '@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2'
  },
  plain: {
    name: 'Roboto',
    file: '@fontsource/roboto/files/roboto-latin-400-normal.woff2'
  }
} as const satisfies Record<string, RetroFont>

const HEX_CHANNEL = /[\da-f]{2}/giu

const HEXADECIMAL = 16

export const inkedWith = (color: string, alpha: number) => {
  const channels = [...color.matchAll(HEX_CHANNEL)].map(([channel]) => {
    return Number.parseInt(channel, HEXADECIMAL)
  })

  return `rgb(${channels.join(' ')} / ${alpha})`
}

const THREAD_LEAF_ALPHA = 0.38

const LIMELIGHT_ALPHA = 0.6

type ThreadInk = Readonly<{
  leaf: string
  leafLit: string
}>

export const threadOf = (ink: ThreadInk) => {
  return `linear-gradient(90deg, ${ink.leafLit} 0%, ${inkedWith(ink.leaf, THREAD_LEAF_ALPHA)} 38%, transparent 100%)`
}

export const limelightOf = (iron: string) => {
  return [
    `0 2px 0 ${inkedWith(iron, LIMELIGHT_ALPHA)}`,
    '0 1px 4px rgb(0 0 0 / 0.95)',
    '0 4px 22px rgb(0 0 0 / 0.8)'
  ].join(', ')
}

const RETRO_SHEET = '@multifus/retro/styles/retro.css'

const HEX_DECLARATION = /--(?<name>[a-z-]+):\s*(?<hex>#[\da-f]{6})\b/gu

const paletteOf = (sheet: string) => {
  const declared = new Map<string, string>()

  for (const found of sheet.matchAll(HEX_DECLARATION)) {
    const { name, hex } = found.groups ?? {}

    if (name !== undefined && hex !== undefined) {
      declared.set(name, hex)
    }
  }

  const hexOf = (name: string) => {
    const hex = declared.get(name)

    if (hex === undefined) {
      throw new Error(`no retro sheet declares --${name} as a hex color`)
    }

    return hex
  }

  return {
    iron: hexOf('iron'),
    slate: hexOf('slate'),
    band: hexOf('band'),
    khaki: hexOf('khaki'),
    cream: hexOf('cream'),
    leaf: hexOf('leaf'),
    leafLit: hexOf('leaf-lit')
  }
}

export type Palette = ReturnType<typeof paletteOf>

export const loadPalette = async (resolve: (specifier: string) => string) => {
  return paletteOf(await readFile(resolve(RETRO_SHEET), 'utf8'))
}

export const dataUrlOf = (markup: string) => {
  return `data:image/svg+xml,${encodeURIComponent(markup)}`
}

export const loadFonts = (resolve: (specifier: string) => string) => {
  return Promise.all(
    Object.values(RETRO_FONTS).map(async ({ name, file }) => {
      return { name, data: await readFile(resolve(file)) }
    })
  )
}
