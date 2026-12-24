import type { PageScreenProps } from '@/@types/screen'
import { Band } from '@/components/band'
import { PageHead } from '@/components/page-head'
import { PageKin } from '@/components/page-kin'
import { PAGES } from '@/constants/pages'
import { FOLD_ANCHOR } from '@/constants/site'

type PlainScreenProps = PageScreenProps

export const PlainScreen = ({ page }: PlainScreenProps) => {
  const { kin } = PAGES[page]

  return (
    <>
      <Band id={FOLD_ANCHOR} className="pt-rest-sm pb-8">
        <PageHead page={page} />
      </Band>
      {kin.length === 0 ? null : <PageKin pages={kin} />}
    </>
  )
}
