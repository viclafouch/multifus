const TOP_LEVEL_VERSION_LINE =
  /^(?<before> {2}"version": ")(?<version>.+?)(?<after>")/mu

export const readVersion = (contents: string) => {
  const version = TOP_LEVEL_VERSION_LINE.exec(contents)?.groups?.version

  if (version === undefined) {
    throw new Error('no top-level version to read in tauri.conf.json')
  }

  return version
}

export const writeVersion = (contents: string, version: string) => {
  return contents.replace(TOP_LEVEL_VERSION_LINE, `$<before>${version}$<after>`)
}
