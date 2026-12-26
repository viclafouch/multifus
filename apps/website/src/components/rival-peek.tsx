import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react'
import { buttonVariants, cn } from '@multifus/retro'
import { PageLink } from '@/components/page-link'
import { RivalTable } from '@/components/rival-table'
import { TRAIT_IDS } from '@/constants/rivals'

export const RivalPeek = () => {
  const { i18n } = useLingui()
  const rows = TRAIT_IDS.length

  return (
    <div className="lure">
      <RivalTable isPeek />
      <PageLink
        page="comparison"
        isBare
        className={cn(
          buttonVariants({ variant: 'slate' }),
          'absolute bottom-6 left-1/2 z-3 -translate-x-1/2'
        )}
      >
        {i18n._(msg({ message: `Voir les ${rows} lignes du comparatif` }))}
      </PageLink>
    </div>
  )
}
