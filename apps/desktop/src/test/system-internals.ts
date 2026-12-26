import type { Platform } from '@tauri-apps/plugin-os'

export type SystemInternals = Readonly<{
  platform: Platform
  version: string
}>
