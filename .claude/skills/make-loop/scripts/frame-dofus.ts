#!/usr/bin/env node
import { execFile } from 'node:child_process'
import process from 'node:process'
import { promisify } from 'node:util'

// oxlint-disable-next-line typescript/strict-void-return -- util.promisify picks execFile's custom promisified form, not the callback overload the rule compares against
const execFileAsync = promisify(execFile)

const WINDOW_WIDTH = 702
const WINDOW_HEIGHT = 560
const TITLE_BAR_HEIGHT = 28
const CAPTURE_WIDTH = 700
const CAPTURE_HEIGHT = 410

const APPLESCRIPT = `tell application "System Events"
  if not (exists process "Dofus Retro") then return "absent"
  tell process "Dofus Retro"
    set report to {}
    repeat with theWindow in windows
      set size of theWindow to {${WINDOW_WIDTH}, ${WINDOW_HEIGHT}}
      set {originX, originY} to position of theWindow
      set {actualWidth, actualHeight} to size of theWindow
      set end of report to (name of theWindow) & tab & originX & tab & originY & tab & actualWidth & tab & actualHeight
    end repeat
    set AppleScript's text item delimiters to linefeed
    return report as text
  end tell
end tell`

const readWindows = async () => {
  const { stdout } = await execFileAsync('osascript', ['-e', APPLESCRIPT])
  const answer = stdout.trim()

  if (answer === 'absent') {
    return null
  }

  return answer.split('\n').map((line) => {
    const [title = '', originX, originY, width, height] = line.split('\t')

    return {
      title,
      originX: Number(originX),
      originY: Number(originY),
      width: Number(width),
      height: Number(height)
    }
  })
}

const windows = await readWindows()

if (windows === null) {
  console.error('Dofus Retro ne tourne pas.')
  process.exit(1)
}

const regionAt = (left: number, top: number) => {
  return [left, top, CAPTURE_WIDTH, CAPTURE_HEIGHT].join(',')
}

for (const { title, originX, originY, width, height } of windows) {
  const isResized = width === WINDOW_WIDTH && height === WINDOW_HEIGHT

  if (!isResized) {
    console.log(
      `${title}\n  refusée à ${WINDOW_WIDTH} × ${WINDOW_HEIGHT}, reste à ${width} × ${height}`
    )
    continue
  }

  const topRegion = regionAt(originX, originY + TITLE_BAR_HEIGHT)
  const bottomRegion = regionAt(
    originX,
    originY + WINDOW_HEIGHT - CAPTURE_HEIGHT
  )

  console.log(
    `${title}\n  fenêtre ${width} × ${height}\n  haut, la carte   ${topRegion}\n  bas, le chat     ${bottomRegion}`
  )
}

console.log('\nscreencapture -x -R<sélection> montre le cadre avant de filmer.')
