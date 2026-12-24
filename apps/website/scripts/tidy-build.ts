import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const CLIENT = join(import.meta.dirname, '..', 'dist', 'client')

const SITEMAP = join(CLIENT, 'sitemap.xml')

const HTTPS_NAMESPACE_OF_TANSTACK_START =
  'xmlns="https://www.sitemaps.org/schemas/sitemap/0.9"'

const HTTP_NAMESPACE_OF_THE_PROTOCOL =
  'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'

rmSync(join(CLIENT, 'pages.json'), { force: true })

const sitemap = readFileSync(SITEMAP, 'utf8')

writeFileSync(
  SITEMAP,
  sitemap.replace(
    HTTPS_NAMESPACE_OF_TANSTACK_START,
    HTTP_NAMESPACE_OF_THE_PROTOCOL
  )
)
