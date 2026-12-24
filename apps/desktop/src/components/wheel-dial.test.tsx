import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { WheelSlice } from '@/@types/wheel'
import { WheelDial } from '@/components/wheel-dial'
import { decorOf, itemAt, textsOf, wheelSliceOf } from '@/test/doubles'

const DEAD_ZONE = 0.32

const SMALLEST = 280

const WIDEST = 720

type DrawParams = {
  readonly slices?: readonly WheelSlice[]
  readonly hovered?: number | null
  readonly diameter?: number
  readonly nobody?: string
  readonly onAim?: (hovered: number | null) => void
}

const TEAM = [
  wheelSliceOf({ nickname: 'Alpha', here: true }),
  wheelSliceOf({ nickname: 'Bravo', class: 'cra', gender: 'female' }),
  wheelSliceOf({ nickname: 'Charlie', class: 'sram', gender: 'male' })
]

const draw = ({
  slices = TEAM,
  hovered = null,
  diameter = 400,
  nobody,
  onAim
}: DrawParams = {}) => {
  const { container } = render(
    <WheelDial
      diameter={diameter}
      deadZone={DEAD_ZONE}
      slices={slices}
      hovered={hovered}
      nobody={nobody}
      onAim={onAim}
    />
  )

  return container
}

const slicesOf = (container: HTMLElement) => {
  return decorOf('.wheel-slice', container)
}

const headWidthOf = (container: HTMLElement) => {
  const style = decorOf('.wheel-head', container).at(0)?.getAttribute('style')
  const width = /width: (?<pixels>[\d.]+)px/u.exec(style ?? '')?.groups?.pixels

  return Number(width ?? '0')
}

const namesOf = (container: HTMLElement) => {
  return textsOf('.wheel-name', container)
}

describe('the drawn wheel', () => {
  it('cuts the disc into as many slices as there are characters', () => {
    expect(slicesOf(draw())).toHaveLength(TEAM.length)
  })

  it('gives the whole disc to the only online character', () => {
    const container = draw({ slices: TEAM.slice(0, 1) })

    expect(slicesOf(container)).toHaveLength(1)
    expect(slicesOf(container)[0]?.getAttribute('fill-rule')).toBe('evenodd')
  })

  it('writes the nickname under each head', () => {
    expect(namesOf(draw())).toStrictEqual(['Alpha', 'Bravo', 'Charlie'])
  })

  it('paints darker the slice of the window you are on', () => {
    const marked = slicesOf(draw()).map((slice) => {
      return slice.hasAttribute('data-here')
    })

    expect(marked).toStrictEqual([true, false, false])
  })

  it('tints the character slice with its color, and leaves the amber to the others', () => {
    const container = draw({
      slices: [
        wheelSliceOf({ nickname: 'Alpha', color: 'sky', here: true }),
        wheelSliceOf({ nickname: 'Bravo', color: 'pine' }),
        wheelSliceOf({ nickname: 'Charlie', color: null })
      ]
    })
    const slices = slicesOf(container)

    expect(slices[0]?.classList).toContain('tint-sky')
    expect(slices[1]?.classList).toContain('tint-pine')
    expect(
      [...itemAt(slices, 2).classList].some((name) => {
        return name.startsWith('tint-')
      })
    ).toBe(false)
  })

  it('tints each slice at rest already, without waiting for the hover', () => {
    const slices = slicesOf(
      draw({
        slices: [
          wheelSliceOf({ nickname: 'Alpha', color: 'sky' }),
          wheelSliceOf({ nickname: 'Bravo', color: 'pine' })
        ],
        hovered: null
      })
    )

    expect(
      slices.map((slice) => {
        return slice.hasAttribute('data-hovered')
      })
    ).toStrictEqual([false, false])
    expect(slices[0]?.classList).toContain('tint-sky')
    expect(slices[1]?.classList).toContain('tint-pine')
  })

  it('puts the head of the front window at the center', () => {
    expect(decorOf('.wheel-face img', draw())).toHaveLength(1)
  })

  it('leaves the center empty when you are on nobody', () => {
    const container = draw({
      slices: [wheelSliceOf({ nickname: 'Alpha' })]
    })

    expect(decorOf('.wheel-face img', container)).toHaveLength(0)
  })

  it('lights the aimed slice, and only it', () => {
    const lit = slicesOf(draw({ hovered: 2 })).map((slice) => {
      return slice.hasAttribute('data-hovered')
    })

    expect(lit).toStrictEqual([false, false, true])
  })

  it('says nothing at the center while one character is left', () => {
    draw({ nobody: 'Personne' })

    expect(screen.queryByText('Personne')).toBeNull()
  })

  it('says at the center that there is nobody when the wheel is empty', () => {
    draw({ slices: [], nobody: 'Personne de connecté' })

    expect(screen.getByText('Personne de connecté')).not.toBeNull()
  })

  it('aims at the slice the mouse touches, and lets go when it leaves', async () => {
    const user = userEvent.setup()

    const aimed = vi.fn<(hovered: number | null) => void>()
    const container = draw({ onAim: aimed })

    await user.hover(itemAt(slicesOf(container), 1))

    expect(aimed).toHaveBeenCalledWith(1)

    await user.unhover(itemAt(slicesOf(container), 1))

    expect(aimed).toHaveBeenCalledWith(null)
  })

  it('lights the nickname of the aimed slice, and only it', () => {
    const container = draw({ hovered: 1 })
    const names = decorOf('.wheel-name', container)

    expect(names[1]?.hasAttribute('data-hovered')).toBe(true)
    expect(names[0]?.hasAttribute('data-hovered')).toBe(false)
  })

  it('grows the whole disc with the gauge', () => {
    const small = headWidthOf(draw({ diameter: SMALLEST }))
    const wide = headWidthOf(draw({ diameter: WIDEST }))

    expect(small).toBeGreaterThan(0)
    expect(wide / small).toBeCloseTo(WIDEST / SMALLEST, 1)
  })

  it('tightens the heads when the whole team is there', () => {
    const three = headWidthOf(draw())
    const eight = headWidthOf(
      draw({
        slices: Array.from({ length: 8 }, (_, rank) => {
          return wheelSliceOf({ nickname: `Membre ${rank}` })
        })
      })
    )

    expect(eight).toBeLessThan(three)
  })
})
