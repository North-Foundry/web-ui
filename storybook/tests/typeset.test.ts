import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { createServer, type ViteDevServer } from 'vite'
import { afterAll, beforeAll, test } from 'vitest'
import { createSSRApp, h, type VNode } from 'vue'
import { renderToString } from 'vue/server-renderer'

type TypesetModule = typeof import('../../src/components/typeset/index.ts')

const root = fileURLToPath(new URL('../../', import.meta.url))
const stylesheet = readFileSync(`${root}src/styles/typeset.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
let server: ViteDevServer
let ui: TypesetModule

/**
 * Starts Vite so the tests can render the text through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false }
  })
  ui = await server.ssrLoadModule('/src/components/typeset/index.ts') as TypesetModule
})

/**
 * Closes the Vite server used to render the text.
 */
afterAll(async () => {
  await server.close()
})

/**
 * Renders a tree of vnodes to HTML through Vue's server renderer.
 */
function ssr(render: () => VNode): Promise<string> {
  return renderToString(createSSRApp({ render }))
}

test('a text can be any element, in the size of a page or of an interface', async () => {
  const page = await ssr(() => h(ui.Typeset, { as: 'article' }, () => 'Text'))
  assert.match(page, /^<article data-slot="typeset" class="typeset">.*Text.*<\/article>$/)

  const panel = await ssr(() => h(ui.Typeset, { size: 'compact', class: 'mt-4' }, () => 'Text'))
  assert.match(panel, /class="typeset typeset-compact mt-4"/)
})

test('every size of a text is a step of the type scale or a share of the text around it', () => {
  const sizes = [...stylesheet.matchAll(/(?:font-size|--typeset-(?:size|h\d)):\s*([^;]+);/g)].map((match) => match[1])
  assert.ok(sizes.length > 0)
  for (const size of sizes) {
    assert.match(size, /^(?:var\(--(?:type|control-text|typeset)[\w-]*\)|[\d.]+em)$/)
  }
})
