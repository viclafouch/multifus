import type { MessageDescriptor } from '@lingui/core'
import { useLingui } from '@lingui/react'

type HingeTabProps = Readonly<{
  label: MessageDescriptor
  isHere: boolean
}>

export const HingeTab = ({ label, isHere }: HingeTabProps) => {
  const { i18n } = useLingui()

  return (
    <summary
      aria-current={isHere ? 'location' : undefined}
      className="tab sighted flex cursor-pointer list-none items-center gap-2 text-deed"
    >
      {i18n._(label)}
      <span aria-hidden className="askmark" />
    </summary>
  )
}
