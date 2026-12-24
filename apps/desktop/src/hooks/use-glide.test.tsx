import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

const motion = vi.hoisted(() => {
  return { isStill: false }
})

vi.mock(import('@/lib/motion'), async (importOriginal) => {
  return {
    ...(await importOriginal()),
    matchIsStill: () => {
      return motion.isStill
    }
  }
})

const { useGlide } = await import('@/hooks/use-glide')

const NAMES = ['Alpha', 'Bravo', 'Charlie'] as const satisfies readonly string[]

type FieldProps = Readonly<{ going: readonly string[] }>

const Field = ({ going }: FieldProps) => {
  const holder = React.useRef<HTMLDivElement>(null)

  useGlide(holder, going.join('·'))

  return (
    <div ref={holder}>
      {NAMES.map((name) => {
        return (
          <span
            key={name}
            data-place={name}
            data-going={going.includes(name) ? '' : undefined}
          >
            {name}
          </span>
        )
      })}
    </div>
  )
}

const placeOf = (name: string) => {
  return screen.getByText(name)
}

describe('useGlide', () => {
  afterEach(() => {
    motion.isStill = false
  })

  it('takes out of the flow the one who leaves, at the place it held', () => {
    const { rerender } = render(<Field going={[]} />)

    rerender(<Field going={['Bravo']} />)

    expect(placeOf('Bravo').style.position).toBe('absolute')
  })

  it('leaves in the flow those who stay', () => {
    const { rerender } = render(<Field going={[]} />)

    rerender(<Field going={['Bravo']} />)

    expect(placeOf('Alpha').style.position).toBe('')
    expect(placeOf('Charlie').style.position).toBe('')
  })

  it('puts back in the flow the one who comes back', () => {
    const { rerender } = render(<Field going={[]} />)

    rerender(<Field going={['Bravo']} />)
    rerender(<Field going={[]} />)

    expect(placeOf('Bravo').style.position).toBe('')
  })

  it('touches nothing when the motion is refused', () => {
    motion.isStill = true

    const { rerender } = render(<Field going={[]} />)

    rerender(<Field going={['Bravo']} />)

    expect(placeOf('Bravo').style.position).toBe('')
  })
})
