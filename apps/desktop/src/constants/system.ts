import { platform, version } from '@tauri-apps/plugin-os'

const FIRST_WINDOWS_ELEVEN_BUILD = 22_000

const windowsBuild = () => {
  const [, , build] = version().split('.')

  return Number(build)
}

const matchesMacosFrom = (major: number, minor: number) => {
  const [currentMajor = 0, currentMinor = 0] = version().split('.').map(Number)

  return (
    platform() === 'macos' &&
    (currentMajor > major || (currentMajor === major && currentMinor >= minor))
  )
}

export const HAS_PROTECTION_OVERRIDE = matchesMacosFrom(27, 3)

export const IS_WINDOWS_ELEVEN =
  platform() === 'windows' && windowsBuild() >= FIRST_WINDOWS_ELEVEN_BUILD
