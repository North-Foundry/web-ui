import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type DatePickerModule = typeof import('../../src/components/date-picker/index.ts');
type PopoverModule = typeof import('../../src/components/popover/index.ts');
type ButtonModule = typeof import('../../src/components/button/index.ts');
type DateModule = typeof import('@internationalized/date');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let picker: DatePickerModule;
let popover: PopoverModule;
let button: ButtonModule;
let dates: DateModule;

/**
 * Starts Vite so the tests can render the date picker through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  const components = '/src/components';
  picker = await server.ssrLoadModule(`${components}/date-picker/index.ts`) as DatePickerModule;
  popover = await server.ssrLoadModule(`${components}/popover/index.ts`) as PopoverModule;
  button = await server.ssrLoadModule(`${components}/button/index.ts`) as ButtonModule;
  dates = await server.ssrLoadModule('@internationalized/date') as DateModule;
});

/**
 * Closes the Vite server used to render the date picker.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a component with the given props and default slot.
 */
async function render(
  component: unknown,
  props: Record<string, unknown>,
  slot?: () => unknown,
): Promise<string> {
  const app = createSSRApp({ render: () => h(component as never, props, slot as never) });
  return renderToString(app);
}

test('an empty date picker shows its placeholder and is marked as such', async () => {
  const html = await render(picker.DatePicker, { placeholder: 'Pick a day' });

  assert.match(html, / data-placeholder(?=[\s>])/);
  assert.match(html, /data-slot="date-picker-value"[^>]*>Pick a day</);
});

test('a date picker shows its date in the locale\'s medium style', async () => {
  const date = new dates.CalendarDate(2026, 12, 21);
  const english = await render(picker.DatePicker, { modelValue: date, locale: 'en-US' });
  const italian = await render(picker.DatePicker, { modelValue: date, locale: 'it-IT' });

  assert.doesNotMatch(english, / data-placeholder(?=[\s>])/);
  assert.match(english, /data-slot="date-picker-value"[^>]*>Dec 21, 2026</);
  assert.match(italian, /data-slot="date-picker-value"[^>]*>21 dic 2026</);
});

test('a popover trigger with as-child leaves the child its own slot', async () => {
  const html = await render(popover.Popover, {}, () =>
    h(popover.PopoverTrigger, { asChild: true }, () =>
      h(button.Button, { variant: 'outline' }, () => 'Open'),
    ),
  );

  assert.match(html, /data-slot="button"/);
  assert.doesNotMatch(html, /data-slot="popover-trigger"/);
});
