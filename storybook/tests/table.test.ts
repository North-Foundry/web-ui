import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type TableModule = typeof import('../../src/components/table/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let html: string;
let stripedHtml: string;

/**
 * Renders one table with a head, a body and a foot through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  const ui = await server.ssrLoadModule(
    '/src/components/table/index.ts',
  ) as TableModule;
  /**
   * Renders the table, striped or not.
   */
  const render = (isStriped: boolean) => renderToString(createSSRApp({
    render: () =>
      h(ui.Table, { 'aria-describedby': 'note', class: 'w-auto', striped: isStriped }, () => [
        h(ui.TableCaption, () => 'Invoices'),
        h(ui.TableHeader, () =>
          h(ui.TableRow, () => [
            h(ui.TableHead, () => 'Invoice'),
            h(ui.TableHead, { numeric: true }, () => 'Amount'),
          ]),
        ),
        h(ui.TableBody, () =>
          h(ui.TableRow, () => [
            h(ui.TableRowHeader, () => 'NF-1'),
            h(ui.TableCell, { numeric: true }, () => '12'),
          ]),
        ),
        h(ui.TableBody, () => h(ui.TableEmpty, { colspan: 2, class: 'py-4' }, () => 'Nothing')),
        h(ui.TableFooter, () =>
          h(ui.TableRow, () => h(ui.TableRowHeader, { colspan: 2 }, () => 'Total')),
        ),
      ]),
  }));
  html = await render(false);
  stripedHtml = await render(true);
});

/**
 * Closes the Vite server used to render the table.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Lists the opening tags of a slot, in order.
 */
function tags(slot: string): string[] {
  return html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`, 'g')) ?? [];
}

test('the parts are native table elements, in order', () => {
  const order = ['<table', '<caption', '<thead', '<tbody', '<tfoot'].map((tag) => html.indexOf(tag));
  assert.ok(order.every((at, index) => at > (order[index - 1] ?? -1)), String(order));
});

test('headings say whether they name a column or a row', () => {
  assert.equal(tags('table-head').filter((tag) => /scope="col"/.test(tag)).length, 2);
  assert.equal(tags('table-row-header').filter((tag) => /scope="row"/.test(tag)).length, 2);
  assert.match(tags('table-row-header')[1] ?? '', /colspan="2"/);
});

test('figures and their heading sit at the end', () => {
  assert.doesNotMatch(tags('table-head')[0] ?? '', /data-numeric/);
  assert.match(tags('table-head')[1] ?? '', /\btext-end\b/);
  assert.match(tags('table-cell')[0] ?? '', /\btext-end\b/);
});

test('attributes and classes go to the table, and the caption has an id', () => {
  assert.match(tags('table')[0] ?? '', /aria-describedby="note"/);
  assert.match(tags('table')[0] ?? '', /\bw-auto\b/);
  assert.doesNotMatch(tags('table-container')[0] ?? '', /aria-describedby|tabindex/);
  assert.match(tags('table-caption')[0] ?? '', /\sid="[^"]+"/);
});

test('the empty message spans the columns in a row that does not light up', () => {
  const [cell] = tags('table-empty');
  assert.match(cell ?? '', /^<td/);
  assert.match(cell ?? '', /colspan="2"/);
  assert.match(cell ?? '', /\bpy-4\b/);
  assert.doesNotMatch(cell ?? '', /\bpy-14\b/);
  assert.match(tags('table-row')[2] ?? '', /:hover:bg-transparent/);
  assert.doesNotMatch(tags('table-row')[2] ?? '', /:hover:bg-foreground/);
});

test('only a striped table says so, and it stays a plain attribute of the table', () => {
  assert.doesNotMatch(tags('table')[0] ?? '', /striped/);
  assert.match(stripedHtml, /<table[^>]*\sdata-striped/);
  assert.doesNotMatch(stripedHtml, /<table[^>]*\sstriped/);
});

test('the frame has round corners only with its focus ring, since it cuts the last row', () => {
  const frame = tags('table-container')[0] ?? '';
  assert.match(frame, /\sclass="[^"]*focus-visible:rounded[\s"]/);
  assert.doesNotMatch(frame, /[\s"]rounded[-\s"]/);
});
