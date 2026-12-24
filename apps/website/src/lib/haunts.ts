import type { PageId } from '@/@types/page'
import { MONSTERS } from '@/constants/monsters'
import { PAGE_IDS } from '@/constants/pages'

const FIRST_HAUNT = 65

const HAUNT_GAP = 12

const HAUNT_DRIFT = 5

const HAUNT_COUNT = 16

const DECK_SEED = 'multifus'

type Band = Readonly<{
  from: number
  upTo: number
}>

const NEAR_BAND = { from: 2, upTo: 9 } as const satisfies Band

const FAR_BAND = { from: 12, upTo: 24 } as const satisfies Band

const FAR_EVERY = 3

const SEED_START = 2_166_136_261

const SEED_PRIME = 16_777_619

const ROLL_STEP = 1_831_565_813

const ROLL_RANGE = 4_294_967_296

const MULBERRY_SHIFTS = { first: 15, second: 7, last: 14 } as const

const MULBERRY_ODD_BITS = 61

type Haunt = Readonly<{
  span: number
  rise: number
  way: 'west' | 'east'
  monster: (typeof MONSTERS)[number]
}>

const seedOf = (word: string) => {
  let seed = SEED_START

  for (const letter of word) {
    seed = Math.imul(seed ^ letter.charCodeAt(0), SEED_PRIME)
  }

  return seed >>> 0
}

const rollerFrom = (seed: number) => {
  let state = seed

  return () => {
    state = (state + ROLL_STEP) >>> 0
    let drawn = Math.imul(state ^ (state >>> MULBERRY_SHIFTS.first), state | 1)
    drawn ^=
      drawn +
      Math.imul(
        drawn ^ (drawn >>> MULBERRY_SHIFTS.second),
        drawn | MULBERRY_ODD_BITS
      )

    return ((drawn ^ (drawn >>> MULBERRY_SHIFTS.last)) >>> 0) / ROLL_RANGE
  }
}

const shuffledDeck = () => {
  const roll = rollerFrom(seedOf(DECK_SEED))

  return MONSTERS.map((monster) => {
    return { monster, at: roll() }
  })
    .toSorted((one, other) => {
      return one.at - other.at
    })
    .map(({ monster }) => {
      return monster
    })
}

const DECK = shuffledDeck()

const monsterDealtAt = (rank: number) => {
  const monster = DECK[rank % DECK.length]

  if (monster === undefined) {
    throw new Error('the deck holds no monster to deal')
  }

  return monster
}

const matchIsSameParity = (one: number, other: number) => {
  return (one + other) % 2 === 0
}

export const hauntsOf = (page: PageId) => {
  const roll = rollerFrom(seedOf(page))
  const dealt = PAGE_IDS.indexOf(page) * HAUNT_COUNT

  return Array.from({ length: HAUNT_COUNT }, (_unused, rank): Haunt => {
    const down =
      FIRST_HAUNT + rank * HAUNT_GAP + Math.floor(roll() * HAUNT_DRIFT)
    const { from, upTo } =
      rank % FAR_EVERY === FAR_EVERY - 1 ? FAR_BAND : NEAR_BAND
    const across = from + Math.floor(roll() * (upTo - from))

    return {
      span: matchIsSameParity(across, down) ? across + 1 : across,
      rise: down,
      way: rank % 2 === 0 ? 'west' : 'east',
      monster: monsterDealtAt(dealt + rank)
    }
  })
}
