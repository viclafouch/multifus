import type { Language } from './language.ts'
import type { Shot, Size } from './media.ts'

export type PageId =
  | 'ankama'
  | 'autoFocus'
  | 'comparison'
  | 'download'
  | 'faq'
  | 'home'
  | 'journal'
  | 'legal'
  | 'mac'
  | 'notes'
  | 'relay'
  | 'runeTable'
  | 'walk'
  | 'wheel'
  | 'windows'

export type PageKind =
  | 'ankama'
  | 'comparison'
  | 'download'
  | 'faq'
  | 'feature'
  | 'home'
  | 'journal'
  | 'legal'
  | 'mac'
  | 'plain'
  | 'windows'

export type FeatureId =
  | 'autoFocus'
  | 'notes'
  | 'relay'
  | 'runeTable'
  | 'walk'
  | 'wheel'

export type Loop = Readonly<{
  source: string
  size: Size
  poster: Shot
  seconds: number
  filmed: string
}>

export type Trailer = Pick<Loop, 'seconds'> &
  Readonly<{
    id: string
    posters: Record<Language, Shot>
    uploaded: string
    spoken: Language
  }>

export type Page = Readonly<{
  kind: PageKind
  slugs: Readonly<Record<Language, string>>
  loop: FeatureId | null
  kin: readonly FeatureId[]
}>
