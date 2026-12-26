/**
 * Checks which view a stack shows, which way it goes, and where the scroll area and the focus end up.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { createServer, type ViteDevServer } from 'vite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, test, vi } from 'vitest';
import { type EffectScope, createSSRApp, effectScope, h, nextTick, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { motionClasses } from '../../src/components/motion/Motion';
import { viewStackEffects } from '../../src/components/view-stack/ViewStack';
import { useViewChange, viewDirection } from '../../src/components/view-stack/useViewChange';

type ViewStackModule = typeof import('../../src/components/view-stack/index.ts');

describe('markup', () => {
  let server: ViteDevServer;
  let ui: ViewStackModule;

  beforeAll(async () => {
    server = await createServer({
      root: fileURLToPath(new URL('../../', import.meta.url)),
      configFile: false,
      plugins: [vue()],
      server: { middlewareMode: true, hmr: false, ws: false },
    });
    ui = await server.ssrLoadModule('/src/components/view-stack/index.ts') as ViewStackModule;
  });
  afterAll(() => server.close());

  test('only the view on screen is rendered, at rest', async () => {
    const html = await renderToString(createSSRApp({
      render: () => h(ui.ViewStack, { view: 'details' }, () => [
        h(ui.ViewStackItem, { value: 'list' }, () => 'Every run'),
        h(ui.ViewStackItem, { value: 'details', class: 'mine' }, () => 'One run'),
      ]),
    }));
    assert.match(html, /data-slot="view-stack-item"[^>]*class="[^"]*mine[^"]*"[^>]*>.*One run/s);
    assert.doesNotMatch(html, /Every run|data-motion=|data-moving=/);
  });
});

describe('direction', () => {
  test('it follows the order of the views', () => {
    const views = ['list', 'details', 'edit'];
    assert.equal(viewDirection(views, 'list', 'edit'), 'forward');
    assert.equal(viewDirection(views, 'edit', 'details'), 'back');
  });

  test('coming back undoes the movement of going forward', () => {
    for (const { forward, back } of Object.values(viewStackEffects)) {
      assert.deepEqual(back, { enter: forward.leave, leave: forward.enter });
    }
  });

  test('every effect has a place away from the view', () => {
    for (const { forward } of Object.values(viewStackEffects)) {
      for (const effect of Object.values(forward)) {
        assert.ok(motionClasses.away.includes(`data-[motion=${effect}]:`));
      }
    }
  });

  test('a tube shuts to its line before the line goes', () => {
    const css = readFileSync(new URL('../../src/styles/motion.css', import.meta.url), 'utf8');
    assert.match(css, /--motion-shut: clamp\(0, 2 \* var\(--motion-sweep\), 1\)/);
    assert.match(css, /--motion-fade: clamp\(0, 2 \* var\(--motion-sweep\) - 1, 1\)/);
    for (const effect of Object.values(viewStackEffects.tube.forward)) {
      assert.ok(css.includes(`[data-motion='${effect}'] {`));
    }
  });

  test('the two halves of a dither fill each other\'s gaps', () => {
    const css = readFileSync(new URL('../../src/styles/motion.css', import.meta.url), 'utf8');
    const strips = [...css.matchAll(/%3Cpath d='([^']+)'/g)].map(([, path]) => {
      const cells = new Set<string>();
      for (const [, x, y, width] of path!.matchAll(/M(\d+) (\d+)h(\d+)/g)) {
        for (let cell = Number(x); cell < Number(x) + Number(width); cell += 1) {
          cells.add(`${cell},${y}`);
        }
      }
      return cells;
    });
    assert.equal(strips.length, 2);
    assert.equal(strips[0]!.size + strips[1]!.size, 32 * 8);
    assert.equal(new Set(strips.flatMap((cells) => [...cells])).size, 32 * 8);
  });
});

describe('scroll position and focus', () => {
  /**
   * Stands in for an element: where it is, what it holds and what has been done to it.
   */
  function element(held: Record<string, unknown> = {}) {
    const style: Record<string, unknown> = { setProperty: vi.fn() };
    return {
      held,
      style,
      focus: vi.fn(),
      contains: (other: unknown) => Object.values(held).includes(other),
      querySelector: (selector: string) =>
        held[selector] ?? (selector.startsWith('#') ? null : held.first ?? null),
    };
  }

  const row = { id: 'run-12', focus: vi.fn() };
  const backButton = { id: '', focus: vi.fn() };
  let page: { activeElement: unknown; scrollingElement: unknown };
  let area: { scrollTop: number; clientHeight: number; getBoundingClientRect: () => object };
  let list: ReturnType<typeof element>;
  let details: ReturnType<typeof element>;
  let view: ReturnType<typeof ref<string>>;
  let scope: EffectScope;

  beforeEach(() => {
    vi.clearAllMocks();
    page = { activeElement: row, scrollingElement: null };
    vi.stubGlobal('document', page);
    vi.stubGlobal('CSS', { escape: (text: string) => text });
    vi.stubGlobal('getComputedStyle', () => ({ overflowY: 'auto', scrollPaddingTop: '0px' }));
    area = { scrollTop: 600, clientHeight: 400, getBoundingClientRect: () => ({ top: 50 }) };
    list = element({ '#run-12': row });
    details = element({ first: backButton });
    view = ref('list');
    const stack = {
      parentElement: area,
      getBoundingClientRect: () => ({ top: 50 - area.scrollTop }),
    };
    scope = effectScope();
    scope.run(() =>
      useViewChange(
        () => view.value as string,
        ref(stack as unknown as HTMLElement),
        new Map([
          ['list', () => list as unknown as HTMLElement],
          ['details', () => details as unknown as HTMLElement],
        ]),
      ),
    );
  });
  afterEach(() => {
    scope.stop();
    vi.unstubAllGlobals();
  });

  test('a new view starts from its top, and the one that leaves does not jump', async () => {
    view.value = 'details';
    await nextTick();
    assert.equal(area.scrollTop, 0);
    assert.equal(list.style.marginTop, '-600px');
    assert.equal(backButton.focus.mock.calls.length, 1);
  });

  test('coming back finds the scroll position and the entry that was open', async () => {
    view.value = 'details';
    await nextTick();
    page.activeElement = backButton;
    area.scrollTop = 120;
    view.value = 'list';
    await nextTick();
    assert.equal(area.scrollTop, 600);
    assert.equal(details.style.marginTop, '480px');
    assert.equal(row.focus.mock.calls.length, 1);
  });

  test('an entry that is gone leaves the focus on its view', async () => {
    view.value = 'details';
    await nextTick();
    page.activeElement = backButton;
    delete list.held['#run-12'];
    view.value = 'list';
    await nextTick();
    assert.equal(list.focus.mock.calls.length, 1);
  });

  test('a focus elsewhere on the page stays there', async () => {
    page.activeElement = { id: 'search' };
    view.value = 'details';
    await nextTick();
    assert.equal(backButton.focus.mock.calls.length + details.focus.mock.calls.length, 0);
  });
});
