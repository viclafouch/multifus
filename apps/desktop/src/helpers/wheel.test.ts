import { describe, expect, it } from 'vitest'
import type { Display } from '@/@types/display'
import type { WheelSize } from '@/@types/wheel'
import {
  DEMO_FEWEST,
  DEMO_USUAL,
  DIAL_RADIUS,
  LABEL_SMALLEST
} from '@/constants/wheel'
import { screenShape } from '@/helpers/display'
import { dialShape, drawnWheel, headPlace, slicePath } from '@/helpers/wheel'

const DEAD_ZONE = 0.32

const WIDEST_TEAM = 8

const NUMBER = /-?\d+(?:\.\d+)?/gu

const numbersOf = (path: string) => {
  return (path.match(NUMBER) ?? []).map(Number)
}

const RING = 100

const INNER = 16

const SUBPATH = 'M'

const occurrencesOf = (path: string, command: string) => {
  return path.split(command).length - 1
}

const TEAM_SIZES = [
  { count: 1 },
  { count: 2 },
  { count: 6 },
  { count: 8 },
  { count: 12 }
] as const satisfies readonly Readonly<{ count: number }>[]

const DIAMETERS = [
  { diameter: 120 },
  { diameter: 200 },
  { diameter: 280 },
  { diameter: 400 },
  { diameter: 720 }
] as const satisfies readonly Readonly<{ diameter: number }>[]

const SIXTEEN_NINTHS = [
  { width: 1280, height: 720 },
  { width: 1512, height: 850.5 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 }
] as const satisfies readonly Pick<Display, 'width' | 'height'>[]

const READABLE_HEAD = 20

const WIDESCREEN_RATIO = 1.777_78

describe('headPlace', () => {
  it('puts the second one at three o’clock, and follows the hands', () => {
    const right = headPlace({ index: 1, count: 4, ring: RING })
    const bottom = headPlace({ index: 2, count: 4, ring: RING })

    expect(right.x).toBeCloseTo(RING)
    expect(right.y).toBeCloseTo(0)
    expect(bottom.y).toBeCloseTo(RING)
  })
})

describe('slicePath', () => {
  it('draws a whole ring for a single character', () => {
    const path = slicePath({ index: 0, count: 1, inner: INNER })

    expect(occurrencesOf(path, SUBPATH)).toBe(2)
    expect(numbersOf(path)).toContain(DIAL_RADIUS)
    expect(numbersOf(path)).toContain(INNER)
  })
})

describe('dialShape', () => {
  it('grows the head and its nickname with the diameter', () => {
    const small = dialShape({ diameter: 280, deadZone: DEAD_ZONE, count: 6 })
    const wide = dialShape({ diameter: 720, deadZone: DEAD_ZONE, count: 6 })

    expect(wide.head).toBeGreaterThan(small.head)
    expect(wide.label).toBeGreaterThan(small.label)
    expect(wide.hub).toBeGreaterThan(small.hub)
  })

  it('tightens the head when the slices press together', () => {
    const few = dialShape({ diameter: 400, deadZone: DEAD_ZONE, count: 4 })
    const many = dialShape({ diameter: 400, deadZone: DEAD_ZONE, count: 12 })

    expect(many.head).toBeLessThan(few.head)
  })

  it('keeps the head and its nickname inside their slice', () => {
    for (const { count } of TEAM_SIZES) {
      for (const { diameter } of DIAMETERS) {
        const shape = dialShape({ diameter, deadZone: DEAD_ZONE, count })
        const band = (diameter / 2) * (1 - DEAD_ZONE)

        expect(shape.head).toBeLessThanOrEqual(shape.chord)
        expect(shape.head + shape.gap + shape.label).toBeLessThanOrEqual(band)
      }
    }
  })
})

describe('drawnWheel', () => {
  const LAPTOP: Display = {
    name: 'Écran intégré',
    width: 1512,
    height: 982,
    primary: true
  }

  const GAUGE: WheelSize = {
    diameter: 280,
    smallest: 280,
    widest: 720,
    step: 20,
    deadZone: DEAD_ZONE,
    demo: []
  }

  const BOX = 640

  it('takes the shape of the screen that carries Multifus', () => {
    const drawn = drawnWheel({ screen: LAPTOP, size: GAUGE, boxWidth: BOX })

    expect(drawn.ratio).toBeCloseTo(LAPTOP.width / LAPTOP.height)
  })

  it('grows with the gauge, and fits in the box', () => {
    const narrow = drawnWheel({ screen: LAPTOP, size: GAUGE, boxWidth: BOX })
    const wide = drawnWheel({
      screen: LAPTOP,
      size: { ...GAUGE, diameter: 720 },
      boxWidth: BOX
    })

    expect(wide.drawnDiameter).toBeGreaterThan(narrow.drawnDiameter)
    expect(wide.drawnDiameter).toBeLessThanOrEqual(BOX / wide.ratio)
  })

  it('keeps the example readable on every screen, alone as with eight', () => {
    for (const { width, height } of SIXTEEN_NINTHS) {
      for (const count of [DEMO_FEWEST, DEMO_USUAL, WIDEST_TEAM]) {
        const drawn = drawnWheel({
          screen: { ...LAPTOP, width, height },
          size: GAUGE,
          boxWidth: BOX
        })
        const shape = dialShape({
          diameter: drawn.drawnDiameter,
          deadZone: DEAD_ZONE,
          count
        })

        expect(shape.head).toBeGreaterThan(READABLE_HEAD)
        expect(shape.label).toBeGreaterThanOrEqual(LABEL_SMALLEST)
      }
    }
  })

  it('follows the box the plate gives it, once measured', () => {
    const wide = drawnWheel({ screen: LAPTOP, size: GAUGE, boxWidth: BOX })
    const half = drawnWheel({ screen: LAPTOP, size: GAUGE, boxWidth: BOX / 2 })

    expect(wide.drawnDiameter).toBeCloseTo(half.drawnDiameter * 2)
  })

  it('falls back on the drawn screen while nothing is measured', () => {
    const unmeasured = drawnWheel({ screen: LAPTOP, size: GAUGE, boxWidth: 0 })
    const measured = drawnWheel({
      screen: LAPTOP,
      size: GAUGE,
      boxWidth: screenShape(LAPTOP).drawnWidth
    })

    expect(unmeasured.drawnDiameter).toBeCloseTo(measured.drawnDiameter)
  })

  it('takes a sixteen ninths while the system has named no screen', () => {
    const drawn = drawnWheel({ screen: null, size: GAUGE, boxWidth: BOX })

    expect(drawn.ratio).toBeCloseTo(WIDESCREEN_RATIO)
  })
})
