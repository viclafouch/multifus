import { z } from 'zod'
import { type DeliveredPage, complain } from './delivered-page.ts'

const SCHEMA = /<script type="application\/ld\+json">(?<graph>.+?)<\/script>/su

const GRAPH = z.object({
  '@context': z.unknown(),
  '@graph': z.array(z.record(z.string(), z.unknown())).default([])
})

type SchemaNode = z.infer<typeof GRAPH>['@graph'][number]

const QUESTIONS = z
  .array(
    z.object({
      name: z.string().optional(),
      acceptedAnswer: z.object({ text: z.string().optional() }).optional()
    })
  )
  .default([])

const ASK = /\sdata-ask\b/gu

const VIDEO_WANTED = [
  'name',
  'description',
  'thumbnailUrl',
  'uploadDate',
  'duration'
] as const satisfies readonly string[]

const FILE_WANTED = [
  'contentUrl',
  'encodingFormat',
  'width',
  'height'
] as const satisfies readonly string[]

const PLAYER_WANTED = ['embedUrl'] as const satisfies readonly string[]

const videoWantedOf = (video: SchemaNode) => {
  const served = video.embedUrl === undefined ? FILE_WANTED : PLAYER_WANTED

  return [...VIDEO_WANTED, ...served]
}

type CheckNodesParams = Readonly<{
  pathname: string
  nodes: readonly SchemaNode[]
}>

const nodeOf = (nodes: readonly SchemaNode[], type: string) => {
  return nodes.find((node) => {
    return node['@type'] === type
  })
}

const checkSheet = ({ pathname, nodes }: CheckNodesParams) => {
  const sheet = nodeOf(nodes, 'WebPage') ?? nodeOf(nodes, 'FAQPage')

  if (sheet === undefined) {
    complain(pathname, 'no page record')
  } else if (sheet.dateModified === undefined) {
    complain(pathname, 'no day of last change on the page record')
  }
}

type CheckQuestionsParams = CheckNodesParams & Readonly<{ shown: number }>

const checkQuestions = ({ pathname, nodes, shown }: CheckQuestionsParams) => {
  const written = QUESTIONS.parse(nodeOf(nodes, 'FAQPage')?.mainEntity)

  if (written.length !== shown) {
    complain(
      pathname,
      `${written.length} questions written down for ${shown} shown`
    )
  }

  for (const { name, acceptedAnswer } of written) {
    if (!name || !acceptedAnswer?.text) {
      complain(pathname, 'a question written down without its answer')
    }
  }
}

const checkVideo = ({ pathname, nodes }: CheckNodesParams) => {
  const video = nodeOf(nodes, 'VideoObject')

  if (video === undefined) {
    return
  }

  for (const wanted of videoWantedOf(video)) {
    if (video[wanted] === undefined) {
      complain(pathname, `a video written down without its ${wanted}`)
    }
  }
}

export const checkSchema = ({ pathname, html, body }: DeliveredPage) => {
  const written = SCHEMA.exec(html)?.groups?.graph

  if (written === undefined) {
    complain(pathname, 'no schema.org markup')

    return
  }

  const graph = GRAPH.parse(JSON.parse(written))
  const nodes = graph['@graph']

  if (graph['@context'] !== 'https://schema.org') {
    complain(pathname, 'a graph laid outside of schema.org')
  }

  for (const wanted of ['WebSite', 'Person']) {
    if (nodeOf(nodes, wanted) === undefined) {
      complain(pathname, `no ${wanted} record`)
    }
  }

  checkSheet({ pathname, nodes })
  checkQuestions({ pathname, nodes, shown: [...body.matchAll(ASK)].length })
  checkVideo({ pathname, nodes })
}
