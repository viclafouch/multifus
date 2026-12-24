import type { Class, Color, Gender, Portrait } from '@/@types/roster'
import type { Snapshot } from '@/@types/snapshot'
import { removeCharacter, setClass, setColor, setGender } from '@/lib/multifus'

type CharacterMarksParams = Readonly<{
  run: (action: Promise<Snapshot>) => void
}>

const setPortrait = async (nickname: string, portrait: Portrait) => {
  await setClass(nickname, portrait.class)

  return setGender(nickname, portrait.gender)
}

export const characterMarks = ({ run }: CharacterMarksParams) => {
  return {
    handleSetGender: (nickname: string, gender: Gender | null) => {
      run(setGender(nickname, gender))
    },
    handleSetClass: (nickname: string, characterClass: Class | null) => {
      run(setClass(nickname, characterClass))
    },
    handleSetColor: (nickname: string, color: Color | null) => {
      run(setColor(nickname, color))
    },
    handleRemove: (nickname: string) => {
      run(removeCharacter(nickname))
    },
    handleSetPortrait: (nickname: string, portrait: Portrait) => {
      run(setPortrait(nickname, portrait))
    }
  }
}
