import type React from 'react'
import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import type { Language } from '@/@types/language'
import { LOST_PROMISE, LOST_TITLE, LostWord } from '@/components/lost-word'
import { SOURCE_LANGUAGE } from '@/constants/languages'
import { pathOf } from '@/helpers/page'
import { SPEAKERS } from '@/lib/i18n'
import { showAt } from '@/test/router'

type LostWordProps = React.ComponentProps<typeof LostWord>

const show = (language: Language, level: LostWordProps['level'] = 1) => {
  return showAt({
    at: pathOf({ page: 'home', language: SOURCE_LANGUAGE }),
    children: <LostWord language={language} level={level} />
  })
}

describe('the word of the lost page', () => {
  it.each(['es'] as const satisfies readonly Language[])(
    'says in %s that the page does not exist',
    (language) => {
      show(language)

      expect(screen.getByText(SPEAKERS[language]._(LOST_TITLE))).toBeDefined()
      expect(screen.getByText(SPEAKERS[language]._(LOST_PROMISE))).toBeDefined()
    }
  )

  it.each(['es'] as const satisfies readonly Language[])(
    'leads back home in %s',
    (language) => {
      show(language)

      const back = screen.getByRole('link')

      expect(back.getAttribute('href')).toBe(pathOf({ page: 'home', language }))
      expect(back.getAttribute('hreflang')).toBe(language)
    }
  )

  it.each(['en'] as const satisfies readonly Language[])(
    'gives the %s to the screen reader',
    (language) => {
      const { container } = show(language)

      expect(container.innerHTML).toContain(`<div lang="${language}"`)
    }
  )

  it.each(['fr'] as const satisfies readonly Language[])(
    'titles the %s according to the asked rank',
    (language) => {
      show(language, 2)

      expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
      expect(screen.getByRole('heading', { level: 2 })).toBeDefined()
    }
  )
})
