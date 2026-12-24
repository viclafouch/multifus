const MULTIFUS_VERSION_LINE =
  /(?<before>name = "multifus"\r?\nversion = ")(?<version>.+?)(?<after>")/u

export const readVersion = (contents: string) => {
  const version = MULTIFUS_VERSION_LINE.exec(contents)?.groups?.version

  if (version === undefined) {
    throw new Error('no multifus package to read a version from')
  }

  return version
}

export const writeVersion = (contents: string, version: string) => {
  return contents.replace(MULTIFUS_VERSION_LINE, `$<before>${version}$<after>`)
}
