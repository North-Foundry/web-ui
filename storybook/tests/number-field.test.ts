import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type NumberFieldModule = typeof import('../../src/components/number-field/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let field: NumberFieldModule;

/**
 * Starts Vite so the tests can render the number field through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  field = await server.ssrLoadModule(
    '/src/components/number-field/index.ts',
  ) as NumberFieldModule;
});

/**
 * Closes the Vite server used to render the number field.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a whole number field, its buttons around its input, with the given root props.
 */
async function render(props: Record<string, unknown>): Promise<string> {
  const app = createSSRApp({
    render: () =>
      h(field.NumberField, props, () =>
        h(field.NumberFieldContent, null, () => [
          h(field.NumberFieldDecrement),
          h(field.NumberFieldInput),
          h(field.NumberFieldIncrement),
        ]),
      ),
  });
  return renderToString(app);
}

/**
 * The attributes of the button with the given slot, without its class list, whose variants would
 * otherwise read as attributes.
 */
function button(html: string, slot: string): string {
  const tag = html.match(new RegExp(`<button[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? '';
  return tag.replace(/ class="[^"]*"/, '');
}

test('a number field marks its parts for the themes and shows its value formatted', async () => {
  const html = await render({
    defaultValue: 12.5,
    locale: 'en-US',
    formatOptions: { style: 'currency', currency: 'EUR' },
  });

  for (const slot of ['number-field', 'number-field-content', 'number-field-input']) {
    assert.match(html, new RegExp(`data-slot="${slot}"`));
  }
  assert.match(button(html, 'number-field-decrement'), /aria-label="Decrease"/);
  assert.match(button(html, 'number-field-increment'), /aria-label="Increase"/);
  assert.match(html, /value="€12\.50"/);
});

test('a number field at its maximum disables only the button that would pass it', async () => {
  const html = await render({ defaultValue: 10, max: 10 });

  assert.match(button(html, 'number-field-increment'), / disabled[\s=>]/);
  assert.doesNotMatch(button(html, 'number-field-decrement'), / disabled[\s=>]/);
});

test('a joined field is a group of outline buttons around an input, as every theme draws them', async () => {
  const html = await render({ defaultValue: 100, max: 100, variant: 'joined' });

  assert.match(html, /data-slot="number-field"[^>]*data-variant="joined"/);
  assert.match(html, /data-slot="button-group"[^>]*data-orientation="horizontal"/);
  assert.match(html, /<input[^>]*data-slot="input"/);
  assert.doesNotMatch(html, /data-slot="number-field-/);

  const buttons = (html.match(/<button[^>]*>/g) ?? []).map((tag) => tag.replace(/ class="[^"]*"/, ''));
  assert.equal(buttons.length, 2);
  for (const tag of buttons) {
    assert.match(tag, /data-slot="button"/);
    assert.match(tag, /data-variant="outline"/);
  }
  assert.match(buttons[0]!, /aria-label="Decrease"/);
  assert.match(buttons[1]!, /aria-label="Increase"[^>]* disabled|disabled[^>]*aria-label="Increase"/);
});

test('a field keeps the look of its theme unless it asks for the joined one', async () => {
  const html = await render({ defaultValue: 1 });

  assert.match(html, /data-slot="number-field"[^>]*data-variant="default"/);
  assert.doesNotMatch(html, /data-slot="button/);
});

test('a field that only moves by steps keeps its keys and buttons and is not read-only', async () => {
  for (const variant of ['default', 'joined']) {
    const html = await render({ defaultValue: 100, stepsOnly: true, variant });
    const input = html.match(/<input[^>]*>/)?.[0] ?? '';

    assert.match(input, /role="spinbutton"/);
    assert.match(input, /tabindex="0"/);
    assert.match(input, /inputmode="none"/);
    assert.doesNotMatch(input.replace(/ class="[^"]*"/, ''), /readonly|disabled/);
    assert.doesNotMatch(html.replace(/ class="[^"]*"/g, ''), /<button[^>]* disabled/);
  }
});
