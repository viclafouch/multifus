import React from 'react'
import { screenStopped } from '@/lib/multifus'
import { errorMessage, forget } from '@/lib/utils'

type QuietBoundaryProps = Readonly<{
  children: React.ReactNode
}>

type QuietBoundaryState = {
  readonly hasStopped: boolean
}

export class QuietBoundary extends React.Component<
  QuietBoundaryProps,
  QuietBoundaryState
> {
  override state: QuietBoundaryState = { hasStopped: false }

  static getDerivedStateFromError(): QuietBoundaryState {
    return { hasStopped: true }
  }

  // oxlint-disable-next-line class-methods-use-this -- React only calls componentDidCatch on the instance
  override componentDidCatch(error: unknown) {
    forget(screenStopped(errorMessage(error)))
  }

  override render() {
    return this.state.hasStopped ? null : this.props.children
  }
}
