import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ButtonGroupModule = typeof import('../../src/components/button-group/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: ButtonGroupModule;

/**
 * Starts Vite so the tests can render the button group through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/button-group/index.ts',
  ) as ButtonGroupModule;
});

/**
 * Closes the Vite server used to render the button group.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tree of vnodes to HTML through Vue's server renderer.
 */
function ssr(render: () => VNode): Promise<string> {
  return renderToString(createSSRApp({ render }));
}

test('a group is a named group that runs along the row by default', async () => {
  const html = await ssr(() => h(ui.ButtonGroup, { 'aria-label': 'Period' }, () => 'x'));
  assert.match(html, /role="group"/);
  assert.match(html, /aria-label="Period"/);
  assert.match(html, /data-orientation="horizontal"/);
});

test('a vertical group stacks its controls', async () => {
  const html = await ssr(() => h(ui.ButtonGroup, { orientation: 'vertical' }, () => 'x'));
  assert.match(html, /data-orientation="vertical"/);
  assert.match(html, /class="[^"]*\bflex-col\b/);
});

test('a separator runs across the group and can be turned', async () => {
  const across = await ssr(() => h(ui.ButtonGroupSeparator));
  assert.match(across, /role="separator"/);
  assert.match(across, /data-orientation="vertical"/);

  const along = await ssr(() => h(ui.ButtonGroupSeparator, { orientation: 'horizontal' }));
  assert.match(along, /data-orientation="horizontal"/);
});

test('text can be the label of a field', async () => {
  const html = await ssr(() =>
    h(ui.ButtonGroupText, { asChild: true }, () => h('label', { for: 'site' }, 'https://')),
  );
  assert.match(html, /^(?:<!--\[-->)?<label[^>]*data-slot="button-group-text"/);
  assert.match(html, /for="site"/);
});

test('every framed theme styles the text of a group', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /data-slot='button-group-text'/, file);
  }
});

test('text stays below the controls it joins, so their frames keep every edge', () => {
  const css = readFileSync(`${root}src/styles/button-group.css`, 'utf8');
  assert.match(css, /&\[data-slot='button-group-text'\] \{\s*z-index: -1;/);

  const raised = /&:is\(:hover[^{]*\{\s*z-index: 2;/.exec(css);
  assert.ok(raised, 'the control under the pointer comes forward');
  assert.match(raised[0], /:not\([^{]*\[data-slot='button-group-text'\]/);
});

test('the focus of a joined number field goes around the whole group in every theme', () => {
  const css = readFileSync(`${root}src/styles/button-group.css`, 'utf8');
  assert.match(css, /&:has\(> \[data-slot='input'\]:focus-visible\)::after \{/);

  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome, and New York keeps the look of the default theme's input.
    if (file === 'windows-7-chrome.css' || file === 'new-york-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /--joined-focus:/, file);
  }
});
