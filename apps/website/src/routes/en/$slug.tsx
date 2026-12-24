import { createFileRoute } from '@tanstack/react-router'
import { headOfSlug, loadSlug } from '@/helpers/slug'
import { PageScreen } from '@/screens/page-screen'

const LANGUAGE = 'en'

const SlugPage = () => {
  const { page } = Route.useLoaderData()

  return <PageScreen page={page} />
}

export const Route = createFileRoute('/en/$slug')({
  loader: ({ params }) => {
    return loadSlug({ slug: params.slug, language: LANGUAGE })
  },
  head: ({ loaderData }) => {
    return headOfSlug({ loaded: loaderData, language: LANGUAGE })
  },
  component: SlugPage
})
