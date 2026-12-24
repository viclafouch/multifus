import { Lock } from 'lucide-react'
import { i18n } from '@lingui/core'
import { t } from '@lingui/core/macro'
import { Button } from '@multifus/retro'
import type { Snapshot } from '@/@types/snapshot'
import { EmptyState, EmptyStateMark } from '@/components/layout/empty-state'
import { Screen } from '@/components/layout/screen'
import { SystemPageButton } from '@/components/system-page-button'
import { IS_APPLE } from '@/constants/keyboard'
import { HAS_PROTECTION_OVERRIDE } from '@/constants/system'
import { MAP_NAMES } from '@/constants/world'
import { quoted, systemWords } from '@/helpers/wording'
import { requestAuthorization } from '@/lib/multifus'

type AuthorizationScreenProps = Readonly<{
  run: (action: Promise<Snapshot>) => void
}>

const hintLine = () => {
  const words = systemWords()
  const settings = quoted(words.settings)

  if (HAS_PROTECTION_OVERRIDE) {
    const fullAccess = quoted(words.fullAccess)

    return t({
      message: `Dans ${settings}, cliquez sur +, choisissez Multifus, puis ${fullAccess}. Revenez ensuite : cet écran disparaîtra tout seul.`
    })
  }

  return IS_APPLE
    ? t({
        message: `Votre Mac n’accorde jamais cette autorisation dans la seconde. Cochez Multifus dans ${settings}, puis revenez : cet écran disparaîtra tout seul.`
      })
    : t({
        message: `Autorisez Multifus dans ${settings}, puis revenez : cet écran disparaîtra tout seul.`
      })
}

export const AuthorizationScreen = ({ run }: AuthorizationScreenProps) => {
  const words = systemWords()
  const accessibility = quoted(words.accessibility)

  return (
    <Screen title={i18n._(MAP_NAMES.characters)}>
      <EmptyState
        title={t`Multifus attend votre autorisation`}
        body={
          IS_APPLE
            ? t({
                message: `Sans l’autorisation ${accessibility}, Multifus ne peut pas lire le pseudo dans le titre de vos fenêtres Dofus Retro, les mettre devant vous, ni entendre le jeu vous appeler.`
              })
            : t`Sans l’accès aux notifications, Multifus ne peut pas entendre le jeu vous appeler, ni mettre la bonne fenêtre Dofus Retro devant vous.`
        }
        hint={hintLine()}
        mark={
          <EmptyStateMark tone="primary">
            <Lock className="size-mark" strokeWidth={1.75} aria-hidden />
          </EmptyStateMark>
        }
      >
        <Button
          size="sm"
          onClick={() => {
            run(requestAuthorization())
          }}
        >
          {t`Demander l’autorisation`}
        </Button>
        <SystemPageButton page="authorization" variant="slate" size="sm" />
      </EmptyState>
    </Screen>
  )
}
