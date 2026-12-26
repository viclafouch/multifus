import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

const MAX_OUTPUT_BYTES = 67_108_864

export const messageOf = (error: unknown) => {
  return error instanceof Error ? error.message : String(error)
}

const reasonOf = (error: unknown) => {
  return error instanceof Error &&
    'stderr' in error &&
    typeof error.stderr === 'string' &&
    error.stderr !== ''
    ? error.stderr
    : messageOf(error)
}

export const run = async (command: string, args: readonly string[]) => {
  try {
    return await execFileAsync(command, args, { maxBuffer: MAX_OUTPUT_BYTES })
  } catch (error) {
    throw new Error(`${command} a échoué : ${reasonOf(error)}`, {
      cause: error
    })
  }
}

export const matchIsInstalled = async (tool: string) => {
  try {
    await execFileAsync('which', [tool])

    return true
  } catch {
    return false
  }
}
