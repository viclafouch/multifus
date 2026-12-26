import path from 'node:path'
import process from 'node:process'
import { createServer, createServerModuleRunner } from 'vite'
import type { drawEveryCard } from '../src/og/draw.ts'
import { SOURCE_ALIAS, SOURCE_PLUGINS } from '../vite.config.ts'

type DrawModule = Readonly<{
  drawEveryCard: typeof drawEveryCard
}>

const server = await createServer({
  configFile: false,
  mode: 'production',
  root: path.join(import.meta.dirname, '..'),
  logLevel: 'warn',
  server: { middlewareMode: true, watch: null },
  resolve: { alias: SOURCE_ALIAS },
  plugins: SOURCE_PLUGINS
})

const runner = createServerModuleRunner(server.environments.ssr)

try {
  const draw = await runner.import<DrawModule>('/src/og/draw.ts')
  const drawn = await draw.drawEveryCard()

  process.stdout.write(`${drawn} Open Graph images drawn\n`)
} finally {
  await runner.close()
  await server.close()
}
