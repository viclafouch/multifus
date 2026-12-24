import { HOST } from '@/env'
import { type PathParams, ogPathOf, pathOf } from '@/helpers/page'

export const addressOf = ({ page, language }: PathParams) => {
  return `${HOST}${pathOf({ page, language })}`
}

export const ogAddressOf = ({ page, language }: PathParams) => {
  return `${HOST}${ogPathOf({ page, language })}`
}
