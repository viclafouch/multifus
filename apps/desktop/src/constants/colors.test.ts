/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Color } from '@/@types/roster'
import {
  CONES_TO_LINEAR,
  CONES_TO_OKLAB,
  LINEAR_TO_CONES,
  LINEAR_TO_RETINA,
  type Matrix,
  OKLAB_TO_CONES,
  RETINA_TO_LINEAR,
  type Triplet
} from '@/constants/color-matrices.fixture'
import { COLORS, COLOR_TINTS } from '@/constants/colors'
import { COLOR_LABELS } from '@/constants/roster'
import { itemAt } from '@/test-doubles'

const RETRO_STYLES = '@multifus/retro/styles/'

const pathOf = (specifier: string) => {
  return specifier.startsWith(RETRO_STYLES)
    ? join(
        import.meta.dirname,
        '..',
        '..',
        '..',
        '..',
        'packages',
        'retro',
        'src',
        'styles',
        specifier.slice(RETRO_STYLES.length)
      )
    : join(import.meta.dirname, '..', specifier.replace('./', ''))
}

const styleSheet = (specifier: string) => {
  return readFileSync(pathOf(specifier), 'utf8')
}

const THEME = [
  'index.css',
  `${RETRO_STYLES}theme.css`,
  `${RETRO_STYLES}retro.css`
]
  .map(styleSheet)
  .join('\n')

const importsOf = (name: string) => {
  return [
    ...styleSheet(name).matchAll(
      /@import '((?:\.\/|@multifus\/retro\/styles\/)[\w-]+\.css)'/gu
    )
  ].flatMap(([, imported]) => {
    return imported === undefined ? [] : [imported]
  })
}

const SATELLITES = ['banner.css', 'wheel.css'] as const

const loadedBy = (name: string) => {
  return importsOf(name).map(styleSheet).join('\n')
}

const CHARACTER_RS = readFileSync(
  join(
    import.meta.dirname,
    '..',
    '..',
    'src-tauri',
    'src',
    'domain',
    'character.rs'
  ),
  'utf8'
)

const applied = (matrix: Matrix, vector: Triplet): Triplet => {
  const weighted = (row: Triplet) => {
    return row[0] * vector[0] + row[1] * vector[1] + row[2] * vector[2]
  }

  return [weighted(matrix[0]), weighted(matrix[1]), weighted(matrix[2])]
}

const HALF_TURN = 180

const CUBE = 3

const BYTE = 255

const HEXADECIMAL = 16

const SRGB = {
  linearBelow: 0.0031308,
  encodedLinearBelow: 0.04045,
  slope: 12.92,
  scale: 1.055,
  offset: 0.055,
  gamma: 2.4
} as const satisfies Record<string, number>

const LUMINANCE = {
  red: 0.2126,
  green: 0.7152,
  blue: 0.0722
} as const satisfies Record<string, number>

const FLARE = 0.05

const labOfOklch = ([lightness, chroma, hue]: Triplet): Triplet => {
  const radians = (hue * Math.PI) / HALF_TURN

  return [lightness, chroma * Math.cos(radians), chroma * Math.sin(radians)]
}

const linearOfLab = (lab: Triplet): Triplet => {
  const raw = applied(OKLAB_TO_CONES, lab)

  return applied(CONES_TO_LINEAR, [
    raw[0] ** CUBE,
    raw[1] ** CUBE,
    raw[2] ** CUBE
  ])
}

const linearOf = (oklch: Triplet): Triplet => {
  return linearOfLab(labOfOklch(oklch))
}

const labOf = (linear: Triplet): Triplet => {
  const raw = applied(LINEAR_TO_CONES, linear)

  return applied(CONES_TO_OKLAB, [
    Math.cbrt(raw[0]),
    Math.cbrt(raw[1]),
    Math.cbrt(raw[2])
  ])
}

const held = (channel: number) => {
  return Math.min(Math.max(channel, 0), 1)
}

const encoded = (channel: number) => {
  const kept = held(channel)

  return kept <= SRGB.linearBelow
    ? SRGB.slope * kept
    : SRGB.scale * kept ** (1 / SRGB.gamma) - SRGB.offset
}

const decoded = (channel: number) => {
  return channel <= SRGB.encodedLinearBelow
    ? channel / SRGB.slope
    : ((channel + SRGB.offset) / SRGB.scale) ** SRGB.gamma
}

const rgbOf = (linear: Triplet): Triplet => {
  return [
    Math.round(encoded(linear[0]) * BYTE),
    Math.round(encoded(linear[1]) * BYTE),
    Math.round(encoded(linear[2]) * BYTE)
  ]
}

const shownOf = (linear: Triplet): Triplet => {
  const [red, green, blue] = rgbOf(linear)

  return [decoded(red / BYTE), decoded(green / BYTE), decoded(blue / BYTE)]
}

const DEUTAN_FROM_LONG = 0.494207

const DEUTAN_FROM_SHORT = 1.24827

const PROTAN_FROM_MEDIUM = 2.02344

const PROTAN_FROM_SHORT = -2.52581

const BLINDNESSES = ['deuteranopia', 'protanopia'] as const

type Blindness = (typeof BLINDNESSES)[number]

const simulated = (linear: Triplet, blindness: Blindness): Triplet => {
  const [long, medium, short] = applied(LINEAR_TO_RETINA, linear)
  const missing: Triplet =
    blindness === 'deuteranopia'
      ? [long, DEUTAN_FROM_LONG * long + DEUTAN_FROM_SHORT * short, short]
      : [PROTAN_FROM_MEDIUM * medium + PROTAN_FROM_SHORT * short, medium, short]

  return applied(RETINA_TO_LINEAR, missing)
}

const apart = (one: Triplet, other: Triplet) => {
  const first = labOf(one)
  const second = labOf(other)

  return Math.hypot(
    first[0] - second[0],
    first[1] - second[1],
    first[2] - second[2]
  )
}

const luminance = (linear: Triplet) => {
  return (
    LUMINANCE.red * held(linear[0]) +
    LUMINANCE.green * held(linear[1]) +
    LUMINANCE.blue * held(linear[2])
  )
}

const contrast = (one: Triplet, other: Triplet) => {
  const first = luminance(one)
  const second = luminance(other)

  return (Math.max(first, second) + FLARE) / (Math.min(first, second) + FLARE)
}

const declaredValue = (name: string) => {
  const declaration = new RegExp(`--${name}:\\s*([^;]+);`, 'u').exec(THEME)
  const value = declaration?.[1]

  if (value === undefined) {
    throw new Error(`no sheet declares --${name}`)
  }

  return value.trim()
}

const declaredColor = (name: string): Triplet => {
  const value = declaredValue(name)
  const oklch = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/u.exec(value)

  if (oklch === null) {
    throw new Error(`--${name} is not written in oklch`)
  }

  return [Number(oklch[1]), Number(oklch[2]), Number(oklch[3])]
}

const linearOfHex = (hex: string): Triplet => {
  const pairs = hex.match(/[\da-f]{2}/giu) ?? []

  const channel = (rank: number) => {
    return decoded(Number.parseInt(itemAt(pairs, rank), HEXADECIMAL) / BYTE)
  }

  return [channel(0), channel(1), channel(2)]
}

const declaredLinear = (name: string): Triplet => {
  const value = declaredValue(name)
  const borrowed = /^var\(--([a-z-]+)\)$/u.exec(value)?.[1]

  if (borrowed !== undefined) {
    return declaredLinear(borrowed)
  }

  if (value.startsWith('#')) {
    return linearOfHex(value)
  }

  return linearOf(declaredColor(name))
}

const PERCENT = 100

const share = (declaration: string) => {
  const found = new RegExp(declaration, 'u').exec(THEME)

  if (found === null) {
    throw new Error(`no sheet mixes ${declaration}`)
  }

  return Number(found[1]) / PERCENT
}

const SLICE_BLACK = share(String.raw`--slice-ink:[^;]*black ([\d.]+)%`)

const SLICE_HOVERED_WHITE = share(
  String.raw`data-hovered\][^}]*var\(--slice-ink\), white ([\d.]+)%`
)

const mixed = (color: Triplet, other: Triplet, part: number): Triplet => {
  return [
    color[0] * (1 - part) + other[0] * part,
    color[1] * (1 - part) + other[1] * part,
    color[2] * (1 - part) + other[2] * part
  ]
}

const BLACK: Triplet = [0, 0, 0]

const WHITE: Triplet = [1, 0, 0]

const AMBER = 'amber'

const WHEEL_TINTS = [...COLORS, AMBER]

const sliceInk = (tint: string): Triplet => {
  return mixed(labOfOklch(declaredColor(tint)), BLACK, SLICE_BLACK)
}

const sliceFill = (tint: string) => {
  return linearOfLab(sliceInk(tint))
}

const hoveredFill = (tint: string) => {
  return linearOfLab(mixed(sliceInk(tint), WHITE, SLICE_HOVERED_WHITE))
}

const SLICES = WHEEL_TINTS.flatMap((one, index) => {
  return WHEEL_TINTS.slice(index + 1).map((other) => {
    return [one, other] as const
  })
})

const COLOR_COUNT = 12

const SLICE_FLOOR = 0.06

const NAME_FLOOR = 4.5

const HOVERED_NAME_FLOOR = 3

const NORMAL_FLOOR = 0.14

const BLIND_FLOOR = 0.07

const LIVE_FLOOR = 0.16

const PRIMARY_FLOOR = 0.14

const RENDERED_DRIFT = 0.01

const paintedIn = (source: string) => {
  const painted = new Map<string, Triplet>()

  for (const [, variant = '', red, green, blue] of source.matchAll(
    /Self::(\w+) => \[(\d+), (\d+), (\d+)\]/gu
  )) {
    const rgb: Triplet = [Number(red), Number(green), Number(blue)]

    painted.set(variant.toLowerCase(), rgb)
  }

  return painted
}

const PAINTED = paintedIn(CHARACTER_RS)

const painted = (color: Color): Triplet => {
  const found = PAINTED.get(color)

  if (found === undefined) {
    throw new Error(`domain/character.rs paints no ${color}`)
  }

  return found
}

const DECLARED = new Map(
  COLORS.map((color) => {
    return [color, linearOf(declaredColor(color))] as const
  })
)

const declared = (color: Color): Triplet => {
  const found = DECLARED.get(color)

  if (found === undefined) {
    throw new Error(`no sheet declares --${color}`)
  }

  return found
}

const alphabetical = (one: string, other: string) => {
  return one.localeCompare(other)
}

const PAIRS = COLORS.flatMap((one, index) => {
  return COLORS.slice(index + 1).map((other) => {
    return [one, other] as const
  })
})

describe('the palette of the characters', () => {
  it('carries the twelve colors of the theme, and not one more', () => {
    expect(COLORS).toHaveLength(COLOR_COUNT)
    expect(new Set(COLORS).size).toBe(COLOR_COUNT)
    expect(Object.keys(COLOR_TINTS).toSorted(alphabetical)).toStrictEqual(
      COLORS.toSorted(alphabetical)
    )
    expect(Object.keys(COLOR_LABELS).toSorted(alphabetical)).toStrictEqual(
      COLORS.toSorted(alphabetical)
    )
  })

  it.each(PAIRS)('separates %s from %s to the ordinary eye', (one, other) => {
    expect(apart(declared(one), declared(other))).toBeGreaterThanOrEqual(
      NORMAL_FLOOR
    )
  })

  it.each(PAIRS)(
    'separates %s from %s without the red nor the green',
    (one, other) => {
      const distances = BLINDNESSES.map((blindness) => {
        return apart(
          simulated(declared(one), blindness),
          simulated(declared(other), blindness)
        )
      })

      expect(Math.min(...distances)).toBeGreaterThanOrEqual(BLIND_FLOOR)
    }
  )

  it.each(SLICES)('separates %s from %s in a wheel at rest', (one, other) => {
    expect(apart(sliceFill(one), sliceFill(other))).toBeGreaterThanOrEqual(
      SLICE_FLOOR
    )
  })

  it.each(WHEEL_TINTS)('lets a nickname be read on the %s slice', (tint) => {
    const name = declaredLinear('foreground')

    expect(contrast(sliceFill(tint), name)).toBeGreaterThanOrEqual(NAME_FLOOR)
  })

  it.each(WHEEL_TINTS)(
    'lets a nickname be read on the %s slice when hovered',
    (tint) => {
      const name = declaredLinear('foreground')

      expect(contrast(hoveredFill(tint), name)).toBeGreaterThanOrEqual(
        HOVERED_NAME_FLOOR
      )
    }
  )

  it.each(COLORS)('keeps %s far from the green of the online one', (color) => {
    const live = declaredLinear('live')

    expect(apart(declared(color), live)).toBeGreaterThanOrEqual(LIVE_FLOOR)
  })

  it.each(COLORS)(
    'keeps %s far from the amber of a slice without a color',
    (color) => {
      const amber = declaredLinear(AMBER)

      expect(apart(declared(color), amber)).toBeGreaterThanOrEqual(
        PRIMARY_FLOOR
      )
    }
  )

  it.each(COLORS)('shows %s as it is declared', (color) => {
    const shown = shownOf(declared(color))

    expect(apart(declared(color), shown)).toBeLessThanOrEqual(RENDERED_DRIFT)
  })

  it.each(SATELLITES)('serves the twelve tints to %s', (satellite) => {
    const loaded = loadedBy(satellite)

    for (const color of COLORS) {
      expect(loaded).toContain(`--${color}:`)
      expect(loaded).toContain(`@utility tint-${color}`)
    }

    expect(loaded).toContain('@utility stripe')
  })

  it('gives Rust the twelve colors, and not one more', () => {
    expect(PAINTED.size).toBe(COLORS.length)
  })

  it.each(COLORS)(
    'gives %s to the Rust that paints the Windows icon',
    (color) => {
      expect(rgbOf(declared(color))).toStrictEqual(painted(color))
    }
  )
})
