const variantOf = (written: string) => {
  return `${written.slice(0, 1).toLowerCase()}${written.slice(1)}`
}

export const rustVariants = (block: RegExp, source: string) => {
  return (block.exec(source)?.groups?.variants ?? '')
    .split(',')
    .map((variant) => {
      return variant.trim()
    })
    .filter((variant) => {
      return variant.length > 0
    })
    .map(variantOf)
}
