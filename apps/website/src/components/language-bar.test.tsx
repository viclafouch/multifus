import { describe, expect, it } from 'vitest'
import { I18nProvider } from '@lingui/react'
import { screen } from '@testing-library/react'
import type { Language } from '@/@types/language'
import { LanguageBar } from '@/components/language-bar'
import { LANGUAGE_NAMES, LANGUAGES } from '@/constants/languages'
import { pathOf } from '@/helpers/page'
import { SPEAKERS } from '@/lib/i18n'
import { showAt } from '@/test/router'

const show = (current: Language) => {
  return showAt({
    at: pathOf({ page: 'wheel', language: current }),
    children: (
      <I18nProvider i18n={SPEAKERS[current]}>
        <LanguageBar page="wheel" />
      </I18nProvider>
    )
  })
}

describe('the language bar', () => {
  it.each(['es'] as const satisfies readonly Language[])(
    'stays on the page when switching to %s',
    (language) => {
      show('fr')

      const flag = screen.getByRole('link', { name: LANGUAGE_NAMES[language] })

      expect(flag.getAttribute('href')).toBe(
        pathOf({ page: 'wheel', language })
      )
    }
  )

  it('announces to each flag the language it leads to', () => {
    show('fr')

    for (const language of LANGUAGES) {
      const flag = screen.getByRole('link', { name: LANGUAGE_NAMES[language] })

      expect(flag.getAttribute('hreflang')).toBe(language)
      expect(flag.getAttribute('lang')).toBe(language)
    }
  })
})
