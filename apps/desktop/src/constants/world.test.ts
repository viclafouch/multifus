import { describe, expect, it } from 'vitest'
import { MAPS } from '@/constants/world'
import { rustVariants } from '@/test/rust'
import VIEW_SOURCE from '../../src-tauri/src/app/view.rs?raw'

const SCREEN_BLOCK = /pub enum Screen \{(?<variants>[^}]+)\}/u

const RUST_SCREENS = rustVariants(SCREEN_BLOCK, VIEW_SOURCE)

describe('the world', () => {
  it('carries the maps Rust names, in the same order', () => {
    expect([...MAPS]).toStrictEqual(RUST_SCREENS)
  })
})
