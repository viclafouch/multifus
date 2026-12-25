/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PAGE_TINTS } from '@/constants/tints'

const RETRO = readFileSync(
  join(
    import.meta.dirname,
    '..',
    '..',
    '..',
    '..',
    'packages',
    'retro',
    'src',
    'styles',
    'retro.css'
  ),
  'utf8'
)

describe('the tint of the pages', () => {
  it.each([
    'home',
    'autoFocus',
    'wheel',
    'runeTable',
    'relay',
    'notes',
    'mac',
    'windows'
  ] as const)('gives %s a tint the retro sheet declares', (page) => {
    expect(RETRO).toContain(`@utility ${PAGE_TINTS[page]} {`)
  })
})
