import { t } from '@lingui/core/macro'
import { Button, Panel } from '@multifus/retro'
import type { RuneTableStatus } from '@/@types/rune'
import type { Snapshot } from '@/@types/snapshot'
import { GaugeRow } from '@/components/gauge-row'
import { Note } from '@/components/layout/note'
import { PanelHeader } from '@/components/layout/panel-header'
import { IS_APPLE } from '@/constants/keyboard'
import { useDraft } from '@/hooks/use-draft'
import {
  fadeRuneTable,
  previewRuneTable,
  setRuneTableTransparency,
  setRuneTableWidth,
  sizeRuneTable
} from '@/lib/rune-table'
import { forget } from '@/lib/utils'

type PreviewPanelProps = Readonly<{
  runeTable: RuneTableStatus
  run: (action: Promise<Snapshot>) => void
}>

export const PreviewPanel = ({ runeTable, run }: PreviewPanelProps) => {
  const size = useDraft(runeTable.width)
  const veil = useDraft(runeTable.transparency)

  return (
    <Panel>
      <PanelHeader
        title={t`L’aperçu`}
        description={t`Le vrai tableau, posé au milieu de Multifus. Une jauge pour la taille, une pour ce qu’on voit du jeu derrière.`}
      >
        <Button
          variant="slate"
          size="sm"
          onClick={() => {
            run(previewRuneTable())
          }}
        >
          {t`Voir en vrai`}
        </Button>
      </PanelHeader>
      <div className="flex flex-col gap-2.5 px-4 py-4">
        {IS_APPLE ? (
          <Note
            isWarning
          >{t`Le tableau ne s’affiche pas sur un client en plein écran. Forgez dans une fenêtre agrandie.`}</Note>
        ) : null}
        <GaugeRow
          label={t`Taille`}
          reading={t({ message: `${size.draft} px` })}
          current={size.draft}
          min={runeTable.narrowest}
          max={runeTable.widest}
          step={runeTable.step}
          onChange={(width) => {
            size.setDraft(width)
            forget(sizeRuneTable(width))
          }}
          onCommit={(width) => {
            run(setRuneTableWidth(width))
          }}
        />
        <GaugeRow
          label={t`Transparence`}
          reading={t({ message: `${veil.draft} %` })}
          current={veil.draft}
          min={0}
          max={runeTable.clearest}
          step={runeTable.veilStep}
          onChange={(transparency) => {
            veil.setDraft(transparency)
            forget(fadeRuneTable(transparency))
          }}
          onCommit={(transparency) => {
            run(setRuneTableTransparency(transparency))
          }}
        />
      </div>
    </Panel>
  )
}
