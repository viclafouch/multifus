import React from 'react'
import { useMedia } from '@/hooks/use-media'
import { WIDE } from '@/lib/media'

export const useDrawer = () => {
  const drawer = React.useRef<HTMLDialogElement>(null)
  const [isOpen, setIsOpen] = React.useState(false)
  const isWide = useMedia(WIDE)

  const close = () => {
    drawer.current?.close()
  }

  React.useEffect(() => {
    if (isWide) {
      drawer.current?.close()
    }
  }, [isWide])

  React.useEffect(() => {
    const dialog = drawer.current

    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) {
        dialog?.close()
      }
    }

    dialog?.addEventListener('click', closeOnBackdrop)

    return () => {
      dialog?.removeEventListener('click', closeOnBackdrop)
    }
  }, [])

  const open = () => {
    drawer.current?.showModal()
    setIsOpen(true)
  }

  const handleClosed = () => {
    setIsOpen(false)
  }

  return { drawer, isOpen, open, close, handleClosed }
}
