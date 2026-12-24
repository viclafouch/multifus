import React from 'react'
import { TriangleAlert } from 'lucide-react'
import { t } from '@lingui/core/macro'
import { Button } from '@multifus/retro'
import { EmptyState, EmptyStateMark } from '@/components/layout/empty-state'
import { useShowWhenPainted } from '@/hooks/use-show-when-painted'
import { revealJournal, screenStopped } from '@/lib/multifus'
import { reloadScreen } from '@/lib/reload'
import { errorMessage, forget } from '@/lib/utils'

type ErrorBoundaryProps = Readonly<{
  children: React.ReactNode
}>

type ErrorBoundaryState = {
  readonly message: string | null
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { message: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { message: errorMessage(error) }
  }

  // oxlint-disable-next-line class-methods-use-this -- React only calls componentDidCatch on the instance
  override componentDidCatch(error: unknown) {
    forget(screenStopped(errorMessage(error)))
  }

  override render() {
    const { message } = this.state

    if (message === null) {
      return this.props.children
    }

    return <CrashScreen message={message} />
  }
}

type CrashScreenProps = Readonly<{
  message: string
}>

const CrashScreen = ({ message }: CrashScreenProps) => {
  useShowWhenPainted(true)

  return (
    <div role="alert" className="flex min-h-screen flex-col justify-center p-7">
      <EmptyState
        title={t`L’écran s’est arrêté`}
        body={t`Multifus, lui, tourne toujours : vos raccourcis répondent, et une notification ramène encore la bonne fenêtre. Il n’y a que cet écran à relancer.`}
        mark={
          <EmptyStateMark tone="destructive">
            <TriangleAlert
              className="size-mark"
              strokeWidth={1.75}
              aria-hidden
            />
          </EmptyStateMark>
        }
        footer={
          <span className="selectable font-mono text-log wrap-anywhere">
            {message}
          </span>
        }
      >
        <Button
          size="sm"
          onClick={() => {
            reloadScreen()
          }}
        >
          {t`Recharger l’écran`}
        </Button>
        <Button
          variant="slate"
          size="sm"
          onClick={() => {
            forget(revealJournal())
          }}
        >
          {t`Montrer le fichier du journal`}
        </Button>
      </EmptyState>
    </div>
  )
}
