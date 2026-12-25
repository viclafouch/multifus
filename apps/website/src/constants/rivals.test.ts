import { describe, expect, it } from 'vitest'
import {
  HALF_NOTES,
  MINE_NOTES,
  RIVAL_IDS,
  RIVALS,
  TRAIT_IDS,
  TRAITS
} from '@/constants/rivals'
import { alphabetical } from '@/test/order'

const LOST_BY_MULTIFUS = 2

describe('the table of the comparison', () => {
  it('lists exactly the rivals the table carries', () => {
    expect(Object.keys(RIVALS).toSorted(alphabetical)).toStrictEqual(
      [...RIVAL_IDS].toSorted(alphabetical)
    )
  })

  it('does not name the same rival twice', () => {
    const names = RIVAL_IDS.map((rival) => {
      return RIVALS[rival].name
    })

    expect(new Set(names).size).toBe(names.length)
  })

  it('lists exactly the rows the table carries', () => {
    expect(Object.keys(TRAITS).toSorted(alphabetical)).toStrictEqual(
      [...TRAIT_IDS].toSorted(alphabetical)
    )
  })

  it('leaves lost the two rows the page announces', () => {
    const lost = TRAIT_IDS.filter((trait) => {
      return TRAITS[trait].mine === 'no'
    })

    expect(lost).toHaveLength(LOST_BY_MULTIFUS)
  })

  it('says why on each row Multifus does not win outright, and there alone', () => {
    const unwon = TRAIT_IDS.filter((trait) => {
      return TRAITS[trait].mine !== 'yes'
    })
    const told = MINE_NOTES.map((note) => {
      return note.trait
    })

    expect(told.toSorted(alphabetical)).toStrictEqual(
      unwon.toSorted(alphabetical)
    )
  })

  it('gives a note to each half cell, and to them alone', () => {
    const halves = TRAIT_IDS.flatMap((trait) => {
      return RIVAL_IDS.filter((rival) => {
        return TRAITS[trait].theirs[rival] === 'half'
      }).map((rival) => {
        return `${trait}-${rival}`
      })
    })
    const noted = HALF_NOTES.map((note) => {
      return `${note.trait}-${note.rival}`
    })

    expect(noted.toSorted(alphabetical)).toStrictEqual(
      halves.toSorted(alphabetical)
    )
  })
})
