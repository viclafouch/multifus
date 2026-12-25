import { describe, expect, it } from 'vitest'
import { MONSTERS } from '@/constants/monsters'
import { PAGE_IDS } from '@/constants/pages'
import { hauntsOf } from '@/lib/haunts'

const ROWS_CLEARING_A_MONSTER = 7

const ROWS_THE_SHORTEST_PAGE_SHOWS = 2

describe('the monsters haunting the background', () => {
  it.each(PAGE_IDS)('deals %s the same hand every time', (page) => {
    expect(hauntsOf(page)).toStrictEqual(hauntsOf(page))
  })

  it.each(PAGE_IDS)('never repeats a monster on %s', (page) => {
    const drawn = hauntsOf(page).map(({ monster }) => {
      return monster.src
    })

    expect(new Set(drawn).size).toBe(drawn.length)
  })

  it.each(PAGE_IDS)('drops every cell of %s on the isometric grid', (page) => {
    for (const { span, rise } of hauntsOf(page)) {
      expect(Number.isInteger(span)).toBe(true)
      expect(Number.isInteger(rise)).toBe(true)
      expect((span + rise) % 2).toBe(1)
    }
  })

  it.each(PAGE_IDS)('splits the monsters of %s on both sides', (page) => {
    const sides = hauntsOf(page)
      .slice(0, ROWS_THE_SHORTEST_PAGE_SHOWS)
      .map(({ way }) => {
        return way
      })

    expect(new Set(sides)).toStrictEqual(new Set(['west', 'east']))
  })

  it.each(PAGE_IDS)('never stacks two monsters of %s', (page) => {
    const rows = hauntsOf(page)

    for (const [rank, { rise }] of rows.slice(1).entries()) {
      const above = rows[rank]?.rise

      expect(above).toBeDefined()
      expect(rise - Number(above)).toBeGreaterThanOrEqual(
        ROWS_CLEARING_A_MONSTER
      )
    }
  })

  it('shows every monster somewhere on the site', () => {
    const seen = new Set(
      PAGE_IDS.flatMap((page) => {
        return hauntsOf(page).map(({ monster }) => {
          return monster.src
        })
      })
    )

    expect(seen.size).toBe(MONSTERS.length)
  })
})
