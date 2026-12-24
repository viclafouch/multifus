export const decorOf = (selector: string, root: ParentNode = document) => {
  return [...root.querySelectorAll(selector)]
}
