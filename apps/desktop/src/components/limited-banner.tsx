import { NoticeBar } from '@/components/notice-bar'
import { limitedNoticeLines, openLabel } from '@/helpers/wording'
import { openSystemPage } from '@/lib/multifus'
import { ignore } from '@/lib/utils'

export const LimitedBanner = () => {
  const { title, body } = limitedNoticeLines()

  return (
    <NoticeBar
      level="alarm"
      title={title}
      body={body}
      action={{
        label: openLabel('authorization'),
        onAct: () => {
          openSystemPage('authorization').catch(ignore)
        }
      }}
    />
  )
}
