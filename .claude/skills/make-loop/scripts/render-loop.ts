import { mkdtempDisposable, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { run } from './run-tool.ts'

export const MILLISECONDS_PER_SECOND = 1000

type CutFromParams = Readonly<{
  source: string
  start: number
  kept: number
}>

const cutFrom = ({ source, start, kept }: CutFromParams) => {
  return [
    '-y',
    '-v',
    'error',
    '-ss',
    String(start),
    '-i',
    source,
    '-t',
    String(kept)
  ]
}

type WithFramesParams = CutFromParams & Readonly<{ filters: string }>

type RenderVideoParams = WithFramesParams &
  Readonly<{
    crf: number
    output: string
  }>

export const renderVideo = async ({
  source,
  filters,
  start,
  kept,
  crf,
  output
}: RenderVideoParams) => {
  await run('ffmpeg', [
    ...cutFrom({ source, start, kept }),
    '-vf',
    filters,
    '-c:v',
    'libx264',
    '-crf',
    String(crf),
    '-preset',
    'veryslow',
    '-profile:v',
    'high',
    '-pix_fmt',
    'yuv420p',
    '-an',
    '-movflags',
    '+faststart',
    output
  ])
}

const withFrames = async (
  { source, filters, start, kept }: WithFramesParams,
  render: (frames: readonly string[]) => Promise<void>
) => {
  await using folder = await mkdtempDisposable(join(tmpdir(), 'make-loop-'))

  await run('ffmpeg', [
    ...cutFrom({ source, start, kept }),
    '-vf',
    filters,
    join(folder.path, 'f%06d.png')
  ])

  const names = await readdir(folder.path)

  await render(
    names.toSorted().map((name) => {
      return join(folder.path, name)
    })
  )
}

type RenderWebpParams = WithFramesParams &
  Readonly<{
    framesPerSecond: number
    quality: number
    output: string
  }>

export const renderWebp = async ({
  source,
  filters,
  start,
  kept,
  framesPerSecond,
  quality,
  output
}: RenderWebpParams) => {
  await withFrames({ source, filters, start, kept }, async (frames) => {
    await run('img2webp', [
      '-loop',
      '0',
      '-d',
      String(MILLISECONDS_PER_SECOND / framesPerSecond),
      '-lossy',
      '-q',
      String(quality),
      '-m',
      '6',
      ...frames,
      '-o',
      output
    ])
  })
}

type RenderGifParams = WithFramesParams &
  Readonly<{
    framesPerSecond: number
    width: number
    output: string
  }>

export const renderGif = async ({
  source,
  filters,
  start,
  kept,
  framesPerSecond,
  width,
  output
}: RenderGifParams) => {
  await withFrames({ source, filters, start, kept }, async (frames) => {
    await run('gifski', [
      '--fps',
      String(framesPerSecond),
      '--quality',
      '100',
      '--motion-quality',
      '100',
      '--lossy-quality',
      '100',
      '--width',
      String(width),
      '-o',
      output,
      ...frames
    ])
  })
}
