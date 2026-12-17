import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ButtonModule = typeof import('../../src/components/button/index.ts');
type TooltipModule = typeof import('../../src/components/tooltip/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let button: ButtonModule;
let tooltip: TooltipModule;

/**
 * Starts Vite so the tests can render the tooltip through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  button = await server.ssrLoadModule('/src/components/button/index.ts') as ButtonModule;
  tooltip = await server.ssrLoadModule('/src/components/tooltip/index.ts') as TooltipModule;
});

/**
 * Closes the Vite server used to render the tooltip.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tooltip trigger holding a ghost button, given through `as-child` or not.
 */
async function renderTrigger(asChild: boolean): Promise<string> {
  const { Tooltip, TooltipTrigger } = tooltip;
  const app = createSSRApp({
    /**
     * Wraps the button in the tooltip's trigger.
     */
    render: () =>
      h(Tooltip, null, () =>
        h(TooltipTrigger, { asChild }, () => h(button.Button, { variant: 'ghost' }, () => 'Bold')),
      ),
  });
  return renderToString(app);
}

test('a tooltip trigger with as-child leaves the child its own slot', async () => {
  const html = await renderTrigger(true);

  assert.match(html, /data-slot="button"/);
  assert.doesNotMatch(html, /tooltip-trigger/);
});

test('a tooltip trigger without as-child marks its own element', async () => {
  const html = await renderTrigger(false);

  assert.match(html, /data-slot="tooltip-trigger"/);
});
