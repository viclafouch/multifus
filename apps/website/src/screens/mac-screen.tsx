import { useLingui } from '@lingui/react'
import { Trans } from '@lingui/react/macro'
import { AppleLogoIcon } from '@phosphor-icons/react/dist/ssr/AppleLogo'
import { CornersOutIcon } from '@phosphor-icons/react/dist/ssr/CornersOut'
import { DesktopIcon } from '@phosphor-icons/react/dist/ssr/Desktop'
import { DesktopTowerIcon } from '@phosphor-icons/react/dist/ssr/DesktopTower'
import { KeyIcon } from '@phosphor-icons/react/dist/ssr/Key'
import type { PageScreenProps } from '@/@types/screen'
import { Answer } from '@/components/answer'
import { Band } from '@/components/band'
import { BandTitle } from '@/components/band-title'
import { PageBody } from '@/components/page-body'
import { PageHead } from '@/components/page-head'
import { PageKin } from '@/components/page-kin'
import { Question } from '@/components/question'
import { SystemStage } from '@/components/system-stage'
import { PAGE_BODIES } from '@/constants/bodies'
import { PAGES } from '@/constants/pages'
import { QUESTIONS } from '@/constants/questions'
import { QUESTIONS_TITLE } from '@/constants/wording'

type MacScreenProps = PageScreenProps

export const MacScreen = ({ page }: MacScreenProps) => {
  const { i18n } = useLingui()
  const { kin } = PAGES[page]
  const body = PAGE_BODIES[page]

  return (
    <>
      <SystemStage system="macos">
        <PageHead page={page} hasTwoLineTitle />
      </SystemStage>
      {body === null ? null : <PageBody body={body} />}
      <Band className="reveal gap-7 pt-rest-xs pb-rest-lg">
        <BandTitle>{i18n._(QUESTIONS_TITLE)}</BandTitle>
        <ul className="grid items-start gap-4 md:grid-cols-2">
          <li className="reveal">
            <Question ask={QUESTIONS.macFloor.ask} icon={DesktopIcon}>
              <Answer lines={QUESTIONS.macFloor.answer} />
              <p>
                <Trans>
                  Pour lire votre version : menu{' '}
                  <AppleLogoIcon
                    weight="fill"
                    className="inline size-4 align-[-0.15em]"
                    aria-hidden
                  />
                  <span className="sr-only">Pomme</span>, puis À propos de ce
                  Mac.
                </Trans>
              </p>
            </Question>
          </li>
          <li className="reveal">
            <Question ask={QUESTIONS.monterey.ask} icon={DesktopTowerIcon}>
              <Answer lines={QUESTIONS.monterey.answer} />
            </Question>
          </li>
          <li className="reveal">
            <Question ask={QUESTIONS.macAccess.ask} icon={KeyIcon}>
              <Answer lines={QUESTIONS.macAccess.answer} />
            </Question>
          </li>
          <li className="reveal">
            <Question ask={QUESTIONS.macFullScreen.ask} icon={CornersOutIcon}>
              <Answer lines={QUESTIONS.macFullScreen.answer} />
            </Question>
          </li>
        </ul>
      </Band>
      {kin.length === 0 ? null : <PageKin pages={kin} />}
    </>
  )
}
