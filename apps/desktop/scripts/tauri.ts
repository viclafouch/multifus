import { execFileSync } from 'node:child_process'
import path from 'node:path'

export const TAURI_DIR = path.join(import.meta.dirname, '..', 'src-tauri')

export const runCommand = (command: string, args: readonly string[]) => {
  execFileSync(command, args, { stdio: 'pipe' })
}
