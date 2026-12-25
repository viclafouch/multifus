import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import type { WheelStep } from '@/@types/wheel'
import { decorOf, textsOf, wheelSliceOf } from '@/test/doubles'

const bridge = {
  wheelStep: vi.fn(),
  onWheelStep: vi.fn(),
  onWheelAim: vi.fn(),
  onWheelWipe: vi.fn(),
  wheelWiped: vi.fn()
}

vi.mock(import('@/lib/multifus'), () => {
  return bridge
})

const { WheelWindow } = await import('@/screens/wheel-window')

const stepOf = (fields: Partial<WheelStep> = {}): WheelStep => {
  return {
    diameter: 400,
    deadZone: 0.32,
    slices: [],
    hovered: null,
    previewing: false,
    ...fields
  }
}

const stopListening = () => {}

const namesOf = () => {
  return textsOf('.wheel-name')
}

const show = async (step: WheelStep) => {
  bridge.wheelStep.mockResolvedValue(step)
  bridge.onWheelStep.mockResolvedValue(stopListening)
  bridge.onWheelAim.mockResolvedValue(stopListening)
  bridge.onWheelWipe.mockResolvedValue(stopListening)

  render(<WheelWindow />)

  await waitFor(() => {
    expect(decorOf('svg')).not.toHaveLength(0)
  })
}

const TEAM = [
  wheelSliceOf({ nickname: 'Alpha', here: true }),
  wheelSliceOf({ nickname: 'Bravo', class: 'cra', gender: 'female' }),
  wheelSliceOf({ nickname: 'Charlie', class: null, gender: null, main: true })
]

describe('the wheel', () => {
  it('carries one slice per online character, nickname included', async () => {
    await show(stepOf({ slices: TEAM }))

    expect(namesOf()).toStrictEqual(['Alpha', 'Bravo', 'Charlie'])
  })

  it('opens saying so when nobody is online', async () => {
    await show(stepOf({ slices: [] }))

    expect(screen.getByText('Personne de connecté')).not.toBeNull()
  })

  it('gives the star back to the main one, and to it alone', async () => {
    await show(stepOf({ slices: TEAM }))

    expect(screen.getAllByText('Personnage principal')).toHaveLength(1)
  })
})
