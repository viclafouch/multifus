import React from 'react'
import { describe, expect, it } from 'vitest'
import { I18nProvider } from '@lingui/react'
import { screen } from '@testing-library/react'
import type { FeatureId, PageId } from '@/@types/page'
import { Blazon } from '@/components/blazon'
import { FeatureCard } from '@/components/feature-card'
import { PAGE_PORTRAITS } from '@/constants/portraits'
import { pathOf } from '@/helpers/page'
import { SPEAKERS } from '@/lib/i18n'
import { MOSAIC_SIZES } from '@/lib/media'
import { showAt } from '@/test/router'

const show = (children: React.ReactNode) => {
  showAt({
    at: pathOf({ page: 'home', language: 'fr' }),
    children: <I18nProvider i18n={SPEAKERS.fr}>{children}</I18nProvider>
  })

  return screen
    .queryAllByRole('presentation', { hidden: true })
    .map((image) => {
      return image.getAttribute('src')
    })
}

describe('the head of a feature', () => {
  it.each(['journal', 'legal'] as const satisfies readonly PageId[])(
    'leaves the %s title bare, no character stands for it',
    (page) => {
      expect(show(<Blazon page={page} />)).toStrictEqual([])
    }
  )

  it.each(['wheel'] as const satisfies readonly FeatureId[])(
    'signs the card that leads to %s',
    (feature) => {
      expect(
        show(<FeatureCard page={feature} sizes={MOSAIC_SIZES} />)
      ).toContain(PAGE_PORTRAITS[feature])
    }
  )

  it.each(['wheel'] as const satisfies readonly FeatureId[])(
    'crowns the title of the %s page',
    (feature) => {
      expect(show(<Blazon page={feature} />)).toStrictEqual([
        PAGE_PORTRAITS[feature]
      ])
    }
  )
})
