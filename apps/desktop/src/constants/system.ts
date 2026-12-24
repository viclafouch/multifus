import { platform, version } from '@tauri-apps/plugin-os'

const FIRST_WINDOWS_ELEVEN_BUILD = 22_000

const windowsBuild = () => {
  return Number(version().split('.').at(2))
}

type MacosVersion = Readonly<{
  major: number
  minor: number
}>

const FIRST_MACOS_WITH_PROTECTION_OVERRIDE = {
  major: 27,
  minor: 3
} as const satisfies MacosVersion

const matchesMacosFrom = ({ major, minor }: MacosVersion) => {
  const [currentMajor = 0, currentMinor = 0] = version().split('.').map(Number)

  return (
    platform() === 'macos' &&
    (currentMajor > major || (currentMajor === major && currentMinor >= minor))
  )
}

export const HAS_PROTECTION_OVERRIDE = matchesMacosFrom(
  FIRST_MACOS_WITH_PROTECTION_OVERRIDE
)

export const IS_WINDOWS_ELEVEN =
  platform() === 'windows' && windowsBuild() >= FIRST_WINDOWS_ELEVEN_BUILD
