import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { EditorState } from '@codemirror/state';
import { createServer, type ViteDevServer } from 'vite';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

import {
  clampDiagnostics,
  cursorOf,
  editabilityExtensions,
  editableAttributes,
  followSideScroll,
} from '../../src/components/code-editor/CodeEditor';

type CodeEditorModule = typeof import('../../src/components/code-editor/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: CodeEditorModule;

/**
 * Starts Vite so the tests can render the editor through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/code-editor/index.ts') as CodeEditorModule;
});

/**
 * Closes the Vite server used to render the editor.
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

describe('the rendered field', () => {
  test('is an input group that renders without a document and sends its text with a form', async () => {
    const html = await ssr(() => h(ui.CodeEditor, { name: 'query', modelValue: 'size > 1' }));

    assert.match(html, /data-slot="input-group"/);
    assert.match(html, /<input[^>]*type="hidden"[^>]*name="query"[^>]*value="size &gt; 1"/);
  });

  test('has a native disabled control, which themes look for', async () => {
    const disabled = await ssr(() => h(ui.CodeEditor, { disabled: true }));

    assert.match(disabled, /data-disabled/);
    assert.match(disabled, /<input[^>]*data-slot="input-group-control"[^>]* disabled/);
    assert.doesNotMatch(await ssr(() => h(ui.CodeEditor)), /<input[^>]* disabled/);
  });

  test('shows a status line only when it is given one, with the position of the cursor', async () => {
    const status = await ssr(() =>
      h(ui.CodeEditor, null, {
        status: ({ line, column }: { line: number; column: number }) => `${line}:${column}`,
      }),
    );

    assert.match(status, /data-slot="input-group-addon"/);
    assert.match(status, /1:1/);
    assert.doesNotMatch(await ssr(() => h(ui.CodeEditor)), /input-group-addon/);
  });

  test('says how to leave it only where Tab indents', async () => {
    const indenting = await ssr(() => h(ui.CodeEditor, { indentWithTab: true, tabHint: 'Way out' }));

    assert.match(indenting, /class="sr-only"[^>]*>Way out/);
    assert.doesNotMatch(await ssr(() => h(ui.CodeEditor, { tabHint: 'Way out' })), /Way out/);
  });
});

describe('the editable element', () => {
  test('takes attributes as text and keeps false only where it means something', () => {
    assert.deepEqual(
      editableAttributes({
        id: 'filter',
        tabindex: 0,
        'aria-invalid': false,
        'aria-label': undefined,
        hidden: false,
        onClick: () => undefined,
      }),
      { id: 'filter', tabindex: '0', 'aria-invalid': 'false' },
    );
  });

  test('cannot change while disabled or read-only', () => {
    for (const [disabled, readonly, expected] of [
      [false, false, false],
      [true, false, true],
      [false, true, true],
    ] as const) {
      const state = EditorState.create({ extensions: editabilityExtensions(disabled, readonly) });

      assert.equal(state.readOnly, expected);
    }
  });
});

test('problems found in a longer text stay within the current one', () => {
  const problem = { from: 4, to: 9, severity: 'error' as const, message: 'Unknown word' };

  assert.deepEqual(clampDiagnostics([problem], 20), [problem]);
  assert.deepEqual(clampDiagnostics([problem], 6), [{ ...problem, to: 6 }]);
  assert.deepEqual(clampDiagnostics([problem], 2), [{ ...problem, from: 2, to: 2 }]);
});

test('the cursor is counted from line 1, column 1', () => {
  const doc = 'open;\nwait 5s;';

  assert.deepEqual(cursorOf(EditorState.create({ doc })), { line: 1, column: 1 });
  assert.deepEqual(cursorOf(EditorState.create({ doc, selection: { anchor: 10 } })), {
    line: 2,
    column: 5,
  });
});

test('the text is cut by as much as it has scrolled behind the line numbers', () => {
  const properties = new Map<string, string>();
  const style = {
    setProperty: (name: string, value: string) => properties.set(name, value),
  } as unknown as CSSStyleDeclaration;

  followSideScroll({ scrollLeft: 42.5, style });
  assert.equal(properties.get('--code-editor-scrolled'), '42.5px');

  followSideScroll({ scrollLeft: -8, style });
  assert.equal(properties.get('--code-editor-scrolled'), '0px');
});

test('the main entry leaves the editor out, since its CodeMirror packages are optional', () => {
  const manifest = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));
  const packages = Object.keys(manifest.peerDependencies).filter((name) => /codemirror|lezer/.test(name));

  assert.doesNotMatch(readFileSync(`${root}src/index.ts`, 'utf8'), /code-editor/);
  assert.equal(packages.length, 7);
  packages.forEach((name) => assert.equal(manifest.peerDependenciesMeta[name]?.optional, true));
});
