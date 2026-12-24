import process from 'node:process'
import CONFIG from '../src-tauri/tauri.conf.json' with { type: 'json' }
import { runCommand } from './tauri.ts'

const ACCESSIBILITY_SERVICE = 'Accessibility'

const skipReason = () => {
  if (process.platform !== 'darwin') {
    return 'Accessibility is a macOS service'
  }

  return process.env.CI === undefined
    ? null
    : 'a runner never grants Accessibility'
}

const resetAuthorization = () => {
  const { identifier } = CONFIG

  try {
    runCommand('tccutil', ['reset', ACCESSIBILITY_SERVICE, identifier])

    return `Accessibility reset for ${identifier}, tick Multifus again when it asks`
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)

    return `Accessibility left as it was for ${identifier}: ${reason.trim()}`
  }
}

const skipped = skipReason()

const line =
  skipped === null ? resetAuthorization() : `Nothing to reset: ${skipped}`

process.stdout.write(`${line}\n`)
