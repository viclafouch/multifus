import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import type { Display } from '@/@types/display'
import type { Snapshot } from '@/@types/snapshot'
import type { WheelStep } from '@/@types/wheel'

export const setWheelDiameter = async (diameter: number) => {
  return invoke<Snapshot>('set_wheel_diameter', { diameter })
}

export const previewWheel = async (crowd: number) => {
  return invoke<Snapshot>('preview_wheel', { crowd })
}

export const wheelDisplay = async () => {
  return invoke<Display | null>('wheel_display')
}

export const wheelStep = async () => {
  return invoke<WheelStep | null>('wheel_step')
}

export const wheelWiped = async (generation: number) => {
  return invoke<null>('wheel_wiped', { generation })
}

const WHEEL_EVENT = 'multifus://wheel'

export const onWheelStep = async (handle: (step: WheelStep) => void) => {
  return listen<WheelStep>(WHEEL_EVENT, ({ payload }: WheelStepEvent) => {
    handle(payload)
  })
}

type WheelStepEvent = { readonly payload: WheelStep }

const WHEEL_AIM_EVENT = 'multifus://wheel-aim'

export const onWheelAim = async (handle: (hovered: number | null) => void) => {
  return listen<number | null>(
    WHEEL_AIM_EVENT,
    ({ payload }: WheelAimEvent) => {
      handle(payload)
    }
  )
}

type WheelAimEvent = { readonly payload: number | null }

const WHEEL_WIPE_EVENT = 'multifus://wheel-wipe'

export const onWheelWipe = async (handle: (generation: number) => void) => {
  return listen<number>(WHEEL_WIPE_EVENT, ({ payload }: WheelWipeEvent) => {
    handle(payload)
  })
}

type WheelWipeEvent = { readonly payload: number }
