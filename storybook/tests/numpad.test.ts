import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type UiModule = typeof import('../../src/index.ts');
type LogicModule =
  & typeof import('../../src/components/number-field/core/rules.ts')
  & typeof import('../../src/components/number-field/core/text.ts');
type PadModule = typeof import('../../src/components/numpad/Numpad.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: UiModule;
let logic: LogicModule;
let pad: PadModule;

/**
 * Starts Vite so the tests can render the numpad through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  const components = '/src/components/';
  ui = await server.ssrLoadModule('/src/index.ts') as UiModule;
  logic = {
    ...await server.ssrLoadModule(`${components}number-field/core/rules.ts`),
    ...await server.ssrLoadModule(`${components}number-field/core/text.ts`),
  } as LogicModule;
  pad = await server.ssrLoadModule(`${components}numpad/Numpad.ts`) as PadModule;
});

/**
 * Closes the Vite server used to render the numpad.
 */
afterAll(async () => {
  await server.close();
});

const euro: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };

/**
 * Types keys one after the other into a text whose caret is at the end, or all selected.
 */
function typeInto(text: string, keys: string, locale: string, all = false): string {
  const notation = logic.numberNotation(locale, euro);
  let edit = all
    ? { text, start: 0, end: text.length }
    : logic.atEnd(text, notation);
  for (const key of keys) {
    edit = key === '<' ? logic.erase(edit, notation) : logic.insert(edit, key, notation);
  }
  return edit.text;
}

test('the notation follows the locale and the format', () => {
  const italian = logic.numberNotation('it-IT', euro);
  assert.equal(italian.decimal, ',');
  assert.equal(italian.group, '.');
  assert.equal(italian.fractionDigits, 2);
  const yen = logic.numberNotation('ja-JP', { style: 'currency', currency: 'JPY' });
  assert.equal(yen.fractionDigits, 0);
  assert.equal(logic.numberNotation('ar-EG').digits[1], '١');
});

test('a digit replaces a selected number and otherwise goes before the unit', () => {
  const unit = '\u00a0€';
  assert.equal(typeInto(`12,50${unit}`, '7', 'it-IT', true), '7');
  assert.equal(typeInto(`12${unit}`, '3', 'it-IT'), `123${unit}`);
  assert.equal(typeInto(`1.234${unit}`, '5', 'it-IT'), `12345${unit}`);
  assert.equal(typeInto('', '05', 'it-IT'), '5');
  assert.equal(typeInto('', ',5', 'it-IT'), '0,5');
  assert.equal(typeInto('', '0,05', 'it-IT'), '0,05');
});

test('deleting takes the last digit, also of a selected number, and leaves no lone unit', () => {
  const unit = '\u00a0€';
  assert.equal(typeInto(`12,50${unit}`, '<', 'it-IT', true), `12,5${unit}`);
  assert.equal(typeInto(`12${unit}`, '<<', 'it-IT'), '');
  assert.equal(typeInto('', '<', 'it-IT'), '');
});

test('numbers are read in the locale, with their sign and as fractions of a percentage', () => {
  const italian = logic.numberNotation('it-IT', euro);
  assert.equal(logic.readNumber('-1.234,50\u00a0€', italian), -1234.5);
  assert.equal(logic.readNumber('', italian), undefined);
  assert.equal(logic.readNumber('-', italian), undefined);
  assert.equal(logic.readNumber('55%', logic.numberNotation('en', { style: 'percent' })), 0.55);
  assert.equal(logic.readNumber('١٢', logic.numberNotation('ar-EG')), 12);
  assert.equal(logic.toggleSign({ text: '5', start: 0, end: 1 }, italian).text, '-5');
  assert.equal(logic.toggleSign({ text: '-5', start: 0, end: 2 }, italian).text, '5');
});

test('a number names the rule it breaks, and digits stop at the limits', () => {
  const rules = { min: 10, max: 99, step: 1 };
  assert.equal(logic.faultOf(150, rules), 'max');
  assert.equal(logic.faultOf(1, rules), 'min');
  assert.equal(logic.faultOf(12.5, rules), 'step');
  assert.equal(logic.faultOf(0.3, { step: 0.1 }), undefined);
  assert.equal(logic.faultOf(undefined, rules), undefined);
  assert.equal(logic.limitPassed(150, rules), 'max');
  assert.equal(logic.limitPassed(99, rules), undefined);
  assert.equal(logic.limitPassed(1, rules), undefined);
  assert.equal(logic.limitPassed(900, { max: 500 }), 'max');
  assert.equal(logic.limitPassed(-150, { min: -20, max: 40 }), 'min');
  assert.equal(logic.limitPassed(60, { min: -100, max: 40 }), undefined);
});

test('stepping lands on the grid and stops at the range', () => {
  assert.equal(logic.stepFrom(7, 1, { step: 5 }, 5), 10);
  assert.equal(logic.stepFrom(7, -1, { step: 5 }, 5), 5);
  assert.equal(logic.stepFrom(0.2, 1, { step: 0.1 }, 0.1), 0.3);
  assert.equal(logic.stepFrom(99, 1, { max: 99, step: 1 }, 1), 99);
  assert.equal(logic.stepFrom(undefined, 1, { min: 3, step: 1 }, 1), 3);
});

test('decimals are kept out where every step is whole', () => {
  const plain = logic.numberNotation('en');
  assert.equal(logic.hasWholeSteps({ step: 1 }, plain), true);
  assert.equal(logic.hasWholeSteps({ step: 0.5 }, plain), false);
  assert.equal(logic.hasWholeSteps({}, plain), false);
  const percent = logic.numberNotation('en', { style: 'percent' });
  assert.equal(logic.hasWholeSteps({ step: 0.05 }, percent), true);
});

test('the zero fills the places of missing keys and the arrows move by column', () => {
  const plain = pad.numpadRows(false, false);
  assert.deepEqual(
    plain.at(-1)?.map((cell) => [cell.key, cell.span]),
    [['0', 3], ['decrease', 1]],
  );
  const full = pad.numpadRows(true, true);
  assert.deepEqual(full.at(-1)?.map((cell) => cell.key), ['sign', '0', 'decimal', 'decrease']);
  assert.equal(pad.nextNumpadKey(plain, '9', 'ArrowDown'), '0');
  assert.equal(pad.nextNumpadKey(full, '9', 'ArrowDown'), 'decimal');
  assert.equal(pad.nextNumpadKey(full, 'clear', 'ArrowRight'), 'clear');
  assert.equal(pad.nextNumpadKey(full, '1', '5'), undefined);
});

test('the pad names its keys, has one tab stop and leaves out unneeded keys', async () => {
  const html = await renderToString(
    createSSRApp({ render: () => h(ui.Numpad, { decimal: ',', idleKeys: ['increase'] }) }),
  );
  assert.match(html, /role="group"[^>]*aria-label="Numeric keypad"/);
  assert.equal(html.match(/tabindex="0"/g)?.length, 1);
  assert.match(html, /aria-label="Delete last digit"/);
  assert.match(html, /data-key="increase"[^>]*aria-disabled="true"/);
  assert.match(html, /data-key="decimal"/);
  assert.doesNotMatch(html, /data-key="sign"/);
});

test('a step left out snaps to whole numbers, as in the field itself', async () => {
  /**
   * Renders a field and returns whether it tells its numpad to snap to the step.
   */
  async function snapping(props: Record<string, unknown>): Promise<unknown> {
    let seen: unknown;
    const settings = await server.ssrLoadModule(
      '/src/components/number-field/NumberField.ts',
    ) as typeof import('../../src/components/number-field/NumberField.ts');
    const Probe = {
      /** Reads the settings from inside the field. */
      setup() {
        seen = settings.injectNumberFieldSettings(null)?.props.stepSnapping;
        return () => null;
      },
    };
    await renderToString(
      createSSRApp({ render: () => h(ui.NumberField, props, () => h(Probe)) }),
    );
    return seen;
  }

  assert.equal(await snapping({}), undefined);
  assert.equal(await snapping({ stepSnapping: false }), false);
});

test('a field with a numpad keeps its own keyboard only when a button opens the pad', async () => {
  /**
   * Renders a field whose numpad opens as given.
   */
  function render(openOn: 'press' | 'button'): Promise<string> {
    return renderToString(
      createSSRApp({
        render: () =>
          h(ui.NumberField, { defaultValue: 2 }, () => [
            h(ui.NumberFieldNumpad, { openOn }),
            h(ui.NumberFieldContent, null, () => h(ui.NumberFieldInput)),
            h(ui.NumberFieldNumpadTrigger),
          ]),
      }),
    );
  }

  const press = await render('press');
  assert.match(press, /<input[^>]*inputmode="none"/);
  assert.match(press, /aria-keyshortcuts="Alt\+ArrowDown"/);
  assert.match(press, /aria-haspopup="dialog"[^>]*aria-expanded="false"/);
  assert.doesNotMatch(await render('button'), /<input[^>]*inputmode="none"/);
});
