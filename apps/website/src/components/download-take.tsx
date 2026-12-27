import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react'
import { buttonVariants, cn } from '@multifus/retro'
import { DownloadSimpleIcon } from '@phosphor-icons/react/dist/ssr/DownloadSimple'
import { track } from '@vercel/analytics/react'
import type { SystemId } from '@/@types/system'
import { OutLink } from '@/components/out-link'
import { SystemPick } from '@/components/system-pick'
import { PAST_RELEASES, RELEASES } from '@/constants/site'
import { SYSTEM_FLOORS, SYSTEM_IDS, SYSTEM_PACKAGES } from '@/constants/systems'

const PAST_TAKE = msg`Télécharger une version antérieure`

const TAKE_EVENT = 'Download'

type DownloadTakeProps = Readonly<{
  shown: SystemId
  onPick: (system: SystemId) => void
}>

export const DownloadTake = ({ shown, onPick }: DownloadTakeProps) => {
  const { i18n } = useLingui()
  const release = __RELEASE__
  const takes = release?.packages ?? { macos: RELEASES, windows: RELEASES }

  const handleTake = () => {
    if (release === null) {
      return
    }

    track(TAKE_EVENT, { system: shown })
  }

  return (
    <div className="flex flex-col items-start gap-5">
      <SystemPick shown={shown} onPick={onPick} />
      {SYSTEM_IDS.map((system) => {
        return (
          <div
            key={system}
            hidden={system !== shown}
            className="flex flex-col items-start gap-3"
          >
            <a
              href={takes[system]}
              className={cn(
                buttonVariants({ variant: 'leaf', size: 'lead' }),
                'h-auto max-w-full py-3 text-center whitespace-normal'
              )}
              onClick={handleTake}
            >
              <DownloadSimpleIcon weight="bold" aria-hidden />
              {i18n._(SYSTEM_PACKAGES[system])}
            </a>
            <p className="engraved text-aside text-khaki">
              {i18n._(SYSTEM_FLOORS[system])}
            </p>
          </div>
        )
      })}
      <p className="text-aside">
        <OutLink href={PAST_RELEASES}>{i18n._(PAST_TAKE)}</OutLink>
      </p>
    </div>
  )
}
