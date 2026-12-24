import { ignore } from '@/lib/utils'

export const heldAnswer = <Answer>() => {
  let answerWith: (answer: Answer) => void = ignore
  let refuseWith: (reason: Error) => void = ignore

  const promise = new Promise<Answer>((resolve, reject) => {
    answerWith = resolve
    refuseWith = reject
  })

  return { promise, resolve: answerWith, reject: refuseWith }
}
