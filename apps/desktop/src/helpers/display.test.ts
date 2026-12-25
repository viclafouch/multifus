import { describe, expect, it } from 'vitest'
import { DRAWN_SCREEN, WIDESCREEN } from '@/constants/display'
import { screenShape } from '@/helpers/display'
import { displayOf } from '@/test/doubles'

describe('screenShape', () => {
  it('takes the 16/9 when no screen is known yet', () => {
    const shape = screenShape(null)

    expect(shape.width).toBe(WIDESCREEN.width)
    expect(shape.ratio).toBe(WIDESCREEN.width / WIDESCREEN.height)
  })

  it('draws a screen wider than tall at the width of the frame', () => {
    const shape = screenShape(displayOf({ width: 3840, height: 1080 }))

    expect(shape.drawnWidth).toBe(DRAWN_SCREEN.width)
  })

  it('shrinks the drawing of an almost square screen, so that it fits in height', () => {
    const almostSquare = displayOf({ width: 1280, height: 1024 })
    const shape = screenShape(almostSquare)

    expect(shape.drawnWidth).toBeLessThan(DRAWN_SCREEN.width)
    expect(shape.drawnWidth).toBe(
      DRAWN_SCREEN.height * (almostSquare.width / almostSquare.height)
    )
  })
})
