import type React from 'react'
import type { SystemId } from '@/@types/system'
import { Band } from '@/components/band'
import { DownloadCall } from '@/components/download-call'
import { SystemShot } from '@/components/system-shot'
import { FOLD_ANCHOR } from '@/constants/site'

type SystemStageProps = Readonly<{
  system: SystemId
  children: React.ReactNode
}>

export const SystemStage = ({ system, children }: SystemStageProps) => {
  return (
    <Band
      id={FOLD_ANCHOR}
      className="grid marquee gap-x-12 gap-y-10 pt-rest-sm pb-rest"
    >
      <div className="flex flex-col gap-7">
        {children}
        <DownloadCall className="surface-4" />
      </div>
      <div className="unveil">
        <SystemShot system={system} />
      </div>
    </Band>
  )
}
