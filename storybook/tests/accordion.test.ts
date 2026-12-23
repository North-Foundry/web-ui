import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type AccordionModule = typeof import('../../src/components/accordion/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: AccordionModule;

/**
 * Starts Vite so the tests can render the accordion through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/accordion/index.ts',
  ) as AccordionModule;
});

/**
 * Closes the Vite server used to render the accordion.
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

/**
 * Renders two sections, the first one open and the second one disabled.
 */
function sections(): Promise<string> {
  return ssr(() =>
    h(ui.Accordion, { type: 'single', collapsible: true, defaultValue: 'a' }, () => [
      h(ui.AccordionItem, { value: 'a' }, () => [
        h(ui.AccordionTrigger, () => 'First'),
        h(ui.AccordionContent, { class: 'px-2' }, () => 'Shown'),
      ]),
      h(ui.AccordionItem, { value: 'b', disabled: true }, () => [
        h(ui.AccordionTrigger, () => 'Second'),
        h(ui.AccordionContent, () => 'Hidden'),
      ]),
    ]),
  );
}

/**
 * Lists the opening tags of a slot, in order.
 */
function tags(html: string, slot: string): string[] {
  return html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`, 'g')) ?? [];
}

test('each heading is a button that says whether its section is open', async () => {
  const html = await sections();
  assert.equal(html.match(/<h3/g)?.length, 2);
  const [open, disabled] = tags(html, 'accordion-trigger');
  assert.match(open ?? '', /^<button/);
  assert.match(open ?? '', /aria-expanded="true"/);
  assert.match(disabled ?? '', /aria-expanded="false"/);
  assert.match(disabled ?? '', /\sdisabled/);
  assert.equal(tags(html, 'accordion-icon').length, 2);
});

test('only an open section renders its content, and classes go to its panel', async () => {
  const html = await sections();
  assert.match(html, /Shown/);
  assert.doesNotMatch(html, /Hidden/);
  assert.match(tags(html, 'accordion-panel')[0] ?? '', /class="[^"]*\bpx-2\b/);
  assert.match(tags(html, 'accordion-content')[0] ?? '', /role="region"/);
});

test('the icon slot replaces the chevron', async () => {
  const html = await ssr(() =>
    h(ui.Accordion, { type: 'multiple' }, () =>
      h(ui.AccordionItem, { value: 'a' }, () =>
        h(ui.AccordionTrigger, null, { default: () => 'First', icon: () => h('i', 'plus') }),
      ),
    ),
  );
  assert.match(html, /<i>plus<\/i>/);
  assert.equal(tags(html, 'accordion-icon').length, 0);
});

test('every framed theme draws its own accordion', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /data-slot='accordion-trigger'/, file);
  }
});
