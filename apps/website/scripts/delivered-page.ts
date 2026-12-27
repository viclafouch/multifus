import { join } from 'node:path'

export const CLIENT = join(import.meta.dirname, '..', 'dist', 'client')

export const fileOf = (pathname: string) => {
  return pathname === '/'
    ? join(CLIENT, 'index.html')
    : join(CLIENT, pathname, 'index.html')
}

export const capturesOf = (text: string, pattern: RegExp) => {
  return [...text.matchAll(pattern)].flatMap(([, captured]) => {
    return captured === undefined ? [] : [captured]
  })
}

export const complaints: string[] = []

export const complain = (pathname: string, what: string) => {
  complaints.push(`${pathname} : ${what}`)
}

type MetasOfParams = Readonly<{
  html: string
  key: 'name' | 'property'
  value: string
}>

export const metasOf = ({ html, key, value }: MetasOfParams) => {
  return capturesOf(
    html,
    new RegExp(`<meta[^>]*${key}="${value}"[^>]*content="([^"]*)"`, 'gu')
  )
}

export const namedOf = (html: string, name: string) => {
  return metasOf({ html, key: 'name', value: name }).at(0) ?? null
}

export type DeliveredPage = Readonly<{
  pathname: string
  html: string
  body: string
}>
