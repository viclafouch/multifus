import { describe, expect, it } from 'vitest'
import { i18n } from '@lingui/core'
import { RUNE_FAMILY_IDS, RUNE_FAMILY_STATS } from '@multifus/runes'
import { RUNE_STAT_NAMES, TABLE_DRAWN_WIDTH } from '@/constants/runes'
import SETTINGS_SOURCE from '../../src-tauri/src/config/settings.rs?raw'

const rustCount = (source: string, name: string) => {
  const found = new RegExp(`const ${name}: u32 = (\\d+);`, 'u').exec(source)

  if (found === null) {
    throw new Error(`No constant named ${name}`)
  }

  return Number(found[1])
}

const STAT_NAMES = RUNE_FAMILY_IDS.flatMap((family) => {
  return RUNE_FAMILY_STATS[family].map((stat) => {
    return i18n._(RUNE_STAT_NAMES[stat])
  })
})

describe('the table of the rune weights', () => {
  it('is drawn for the narrowest of the widths the gauge gives', () => {
    expect(TABLE_DRAWN_WIDTH).toBe(
      rustCount(SETTINGS_SOURCE, 'RUNE_TABLE_NARROWEST')
    )
  })

  it('names each stat only once', () => {
    expect(new Set(STAT_NAMES).size).toBe(STAT_NAMES.length)
  })
})
