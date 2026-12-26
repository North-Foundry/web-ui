import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, test } from 'vitest'
import { createServer, type ViteDevServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

type ComboboxModule = typeof import('../../src/components/combobox/index.ts')

const root = fileURLToPath(new URL('../../', import.meta.url))
let server: ViteDevServer
let combobox: ComboboxModule

/**
 * Starts Vite so the tests can render the combobox through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false }
  })
  combobox = await server.ssrLoadModule(
    '/src/components/combobox/index.ts'
  ) as ComboboxModule
})

/**
 * Closes the Vite server used to render the combobox.
 */
afterAll(async () => {
  await server.close()
})

/**
 * Renders a component tree built by `tree` through Vue SSR.
 */
async function render(tree: () => unknown): Promise<string> {
  return renderToString(createSSRApp({ render: tree }))
}

test('the trigger is named by its label unless it is given a name', async () => {
  const unnamed = await render(() => h(combobox.Combobox, { options: ['Oak'] }))
  assert.match(unnamed, /data-slot="combobox-trigger"/)
  assert.doesNotMatch(unnamed, /aria-label="Show popup"/)

  const named = await render(() => h(combobox.Combobox, { 'options': ['Oak'], 'aria-label': 'Wood' }))
  assert.match(named, /aria-label="Wood"/)
})
