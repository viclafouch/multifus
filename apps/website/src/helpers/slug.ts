import { notFound } from '@tanstack/react-router'
import { headOf } from '@/helpers/head'
import { pageOf, type PageOfParams, type PathParams } from '@/helpers/page'

export const loadSlug = ({ slug, language }: PageOfParams) => {
  const page = pageOf({ slug, language })

  if (page === null) {
    throw notFound()
  }

  return { page }
}

type HeadOfSlugParams = Readonly<{
  loaded: Pick<PathParams, 'page'> | undefined
  language: PathParams['language']
}>

export const headOfSlug = ({ loaded, language }: HeadOfSlugParams) => {
  return loaded === undefined ? {} : headOf({ page: loaded.page, language })
}
