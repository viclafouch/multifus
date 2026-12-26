import { useLingui } from '@lingui/react'
import { buttonVariants } from '@multifus/retro'
import { DownloadSimpleIcon } from '@phosphor-icons/react/dist/ssr/DownloadSimple'
import { PageLink } from '@/components/page-link'
import { PAGE_NAMES } from '@/constants/wording'

export const DownloadButton = () => {
  const { i18n } = useLingui()

  return (
    <PageLink
      page="download"
      isBare
      className={buttonVariants({ variant: 'leaf', size: 'lead' })}
    >
      <DownloadSimpleIcon weight="bold" aria-hidden />
      {i18n._(PAGE_NAMES.download)}
    </PageLink>
  )
}
