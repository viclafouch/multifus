import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { KeyLabels } from '@/@types/system'
import { KeyCap } from '@/components/key-cap'
import { KeyLabelsProvider } from '@/components/key-labels-provider'

const AZERTY: KeyLabels = { KeyW: 'Z', Semicolon: 'M' }

const draw = (token: string, labels: KeyLabels) => {
  render(
    <KeyLabelsProvider labels={labels}>
      <KeyCap token={token} />
    </KeyLabelsProvider>
  )
}

describe('the drawn key', () => {
  it('carries the letter written on the user keyboard', () => {
    draw('KeyW', AZERTY)

    expect(screen.getByText('Z')).not.toBeNull()
  })
})
