import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Language } from '@/@types/language'
import { LanguageOffer } from '@/components/language-offer'
import { LANGUAGES, SOURCE_LANGUAGE } from '@/constants/languages'
import { pathOf } from '@/helpers/page'
import { showAt } from '@/test/router'

const OFFER_IN_FRENCH = 'Lire cette page en français'

const CLOSE_IN_FRENCH = 'Masquer cette proposition'

const OTHERS = LANGUAGES.filter((language) => {
  return language !== SOURCE_LANGUAGE
})

const show = (offered: Language, onHide = () => {}) => {
  return showAt({
    at: pathOf({ page: 'wheel', language: SOURCE_LANGUAGE }),
    children: <LanguageOffer page="wheel" offered={offered} onHide={onHide} />
  })
}

describe('the language offer', () => {
  it('writes in French when it is French that it offers', () => {
    show('fr')

    const offer = screen.getByRole('link', { name: OFFER_IN_FRENCH })

    expect(offer.getAttribute('hreflang')).toBe('fr')
    expect(screen.getByRole('button', { name: CLOSE_IN_FRENCH })).toBeDefined()
  })

  it.each(OTHERS)('does not write French to whoever speaks %s', (offered) => {
    show(offered)

    expect(screen.queryByText(OFFER_IN_FRENCH)).toBeNull()
    expect(screen.queryByLabelText(CLOSE_IN_FRENCH)).toBeNull()
    expect(screen.getByRole('link').getAttribute('hreflang')).toBe(offered)
  })

  it.each(LANGUAGES)('leads to the same page, in %s', (offered) => {
    show(offered)

    expect(screen.getByRole('link').getAttribute('href')).toBe(
      pathOf({ page: 'wheel', language: offered })
    )
  })

  it.each(LANGUAGES)('gives the %s to the screen reader', (offered) => {
    show(offered)

    expect(screen.getByRole('complementary').getAttribute('lang')).toBe(offered)
  })

  it('lets itself be found in the delivered HTML', () => {
    show('en')

    expect(screen.getByRole('complementary').hasAttribute('data-offer')).toBe(
      true
    )
  })

  it('hides itself on request', async () => {
    const user = userEvent.setup()

    const onHide = vi.fn<() => void>()

    show('fr', onHide)

    await user.click(screen.getByRole('button', { name: CLOSE_IN_FRENCH }))

    expect(onHide).toHaveBeenCalledTimes(1)
  })
})
