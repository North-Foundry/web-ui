import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

import type {
  DataTableColumn,
  DataTableLoad,
  DataTableQuery,
  PageState,
  SortState,
} from '../../src/components/data-table/core/model';

type DataTableModule = typeof import('../../src/components/data-table/index.ts');
type RowsModule =
  typeof import('../../src/components/data-table/composables/useDataTableRows.ts');
type BulkModule =
  typeof import('../../src/components/data-table/composables/useDataTableBulk.ts');
type SelectionModule = typeof import(
  '../../src/components/data-table/composables/useDataTableSelection.ts'
);
type I18nModule = typeof import('../../src/lib/i18n.ts');
type VueModule = typeof import('vue');

interface Item {
  id: number;
  name: string | null;
  size: number;
}

const items: readonly Item[] = [
  { id: 1, name: 'b', size: 10 },
  { id: 2, name: null, size: 9 },
  { id: 3, name: 'É', size: 10 },
  { id: 4, name: 'a', size: 9 },
];

const columns: readonly DataTableColumn<Item>[] = [
  { id: 'id', header: 'Id', rowHeader: true },
  { id: 'name', header: 'Name', sortable: true },
  { id: 'size', header: 'Size', numeric: true, sortable: { first: 'desc' } },
];
const name = columns[1]!;
const size = columns[2]!;

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: DataTableModule;
let rowsModule: RowsModule;
let bulkModule: BulkModule;
let selectionModule: SelectionModule;
let i18n: I18nModule;
let runtime: VueModule;

/**
 * Starts Vite so the tests can load the data table and render it through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  const path = '/src/components/data-table';
  ui = await server.ssrLoadModule(`${path}/index.ts`) as DataTableModule;
  rowsModule = await server.ssrLoadModule(
    `${path}/composables/useDataTableRows.ts`,
  ) as RowsModule;
  bulkModule = await server.ssrLoadModule(
    `${path}/composables/useDataTableBulk.ts`,
  ) as BulkModule;
  selectionModule = await server.ssrLoadModule(
    `${path}/composables/useDataTableSelection.ts`,
  ) as SelectionModule;
  i18n = await server.ssrLoadModule('/src/lib/i18n.ts') as I18nModule;
  runtime = await import('vue');
});

/**
 * Closes the Vite server used by the tests.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Lists the ids of the items in the order of a sort.
 */
function order(sort: SortState): number[] {
  return ui.sortItems(items, sort, columns).map(({ id }) => id);
}

/**
 * Renders a data table with the given props and slots.
 */
function render(props: object, slots: Record<string, (scope: never) => unknown> = {}) {
  const component = ui.DataTable as unknown as Parameters<typeof h>[0];
  return renderToString(createSSRApp({
    render: (): VNode => h(component, { columns, itemKey: 'id', ...props }, slots as never),
  }));
}

/**
 * Lets the promises already settled run their callbacks.
 */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve));
}

test('text sorts by language and missing values stay last both ways', () => {
  assert.deepEqual(order({ name: 'asc' }), [4, 1, 3, 2]);
  assert.deepEqual(order({ name: 'desc' }), [3, 1, 4, 2]);
});

test('later columns settle ties, and what is left keeps its order', () => {
  assert.deepEqual(order({ size: 'asc' }), [2, 4, 1, 3]);
  assert.deepEqual(
    order({ size: 'asc', name: 'desc' }),
    [4, 2, 3, 1],
  );
  assert.deepEqual(order({ unknown: 'asc' }), [1, 2, 3, 4]);
});

test('sorting leaves the given list alone', () => {
  order({ size: 'asc' });
  assert.deepEqual(items.map(({ id }) => id), [1, 2, 3, 4]);
});

test('dates sort by time and a column can bring its own order', () => {
  const dates = [new Date(2026, 1, 1), new Date(NaN), new Date(2025, 1, 1)].map((at) => ({ at }));
  const sorted = ui.sortItems(dates, { at: 'asc' }, [
    { id: 'at', header: 'At' },
  ]);
  assert.deepEqual(sorted, [dates[2], dates[0], dates[1]]);

  const byParity = ui.sortItems(items, { id: 'desc' }, [
    { id: 'id', header: 'Id', sortable: { compare: (a, b) => (a.id % 2) - (b.id % 2) } },
  ]);
  assert.deepEqual(byParity.map(({ id }) => id), [1, 3, 2, 4]);
});

test('a click goes through both directions and then to none', () => {
  const first = ui.nextSort({}, size);
  assert.deepEqual(first, { size: 'desc' });
  const second = ui.nextSort(first, size);
  assert.deepEqual(second, { size: 'asc' });
  assert.deepEqual(ui.nextSort(second, size), {});
  assert.deepEqual(ui.nextSort(second, size, { required: true }), first);
});

test('an additive click keeps the other rules and their places', () => {
  const both = ui.nextSort({ name: 'asc' }, size, { additive: true });
  assert.deepEqual(Object.keys(both), ['name', 'size']);
  const turned = ui.nextSort(both, name, { additive: true });
  assert.deepEqual(Object.entries(turned), [['name', 'desc'], ['size', 'desc']]);
  assert.deepEqual(ui.nextSort(turned, name, { additive: true, required: true }), { size: 'desc' });
  assert.deepEqual(ui.nextSort(both, size), { size: 'asc' });
});

test('a sort lists its columns by importance, and a complete one names the rest as null', () => {
  const sort = { name: null, size: 'desc' } as const;
  assert.deepEqual(ui.readSort(sort), [{ column: 'size', direction: 'desc' }]);
  assert.deepEqual(Object.entries(ui.completeSort(sort, columns)), [['size', 'desc'], ['name', null]]);

  const added = ui.nextSort(sort, name, { additive: true });
  assert.deepEqual(Object.entries(added), [['size', 'desc'], ['name', 'asc']]);
});

test('the icon of a heading tells its direction', async () => {
  /**
   * Counts the sort icons of each kind in the headings.
   */
  async function icons(sort: SortState) {
    const html = await render({ items, sort });
    return ['arrow-up-narrow-wide', 'arrow-down-wide-narrow', 'arrow-up-down'].map(
      (icon) => html.match(new RegExp(`lucide-${icon}[ "]`, 'g'))?.length ?? 0,
    );
  }

  assert.deepEqual(await icons({}), [0, 0, 2]);
  assert.deepEqual(await icons({ size: 'desc', name: null }), [0, 1, 1]);
  assert.deepEqual(await icons({ size: 'desc', name: 'asc' }), [1, 1, 0]);
});

test('headings are buttons, and only the first column sets aria-sort', async () => {
  const html = await render({
    items,
    multiSort: true,
    sort: { size: 'desc', name: 'asc' },
  });
  assert.equal(html.match(/data-slot="data-table-sort"/g)?.length, 2);
  assert.deepEqual(html.match(/aria-sort="\w+"/g), ['aria-sort="descending"']);
  assert.match(html, /dataTable\.positionAscending/);
});

test('presenters draw cells and headings, and a missing value has words', async () => {
  const html = await render({ items }, {
    'cell-size': ({ item, value }: { item: Item; value: number }) => `${item.id}:${value} kg`,
    'head-size': () => 'Weight',
  });
  assert.match(html, /1:10 kg/);
  assert.match(html, /Weight/);
  assert.doesNotMatch(html, /Size/);
  assert.equal(html.match(/dataTable\.noValue/g)?.length, 1);
});

test('a table that loads starts busy, and one without rows says so', async () => {
  const loading = await render({ load: async () => items });
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /aria-label="dataTable\.loading"/);
  assert.match(await render({ items: [] }), /dataTable\.empty/);
});

/**
 * Runs the rows' composable on a load function, with the sort and the page in refs.
 */
function loadRows(load: DataTableLoad<Item>, mode: 'client' | 'server', firstPage?: PageState) {
  const page = runtime.ref(firstPage);
  const sort = runtime.ref<SortState>({});
  const scope = runtime.effectScope();
  const table = scope.run(() =>
    rowsModule.useDataTableRows<Item>({
      items: () => undefined,
      load: () => load,
      columns: () => columns,
      sort: () => sort.value,
      filters: () => ({}),
    search: () => '',
      page: () => page.value,
      total: () => undefined,
      mode: () => mode,
      locale: () => 'en-US',
    }),
  )!;
  return { ...table, askedPage: page, scope, sort };
}

test('a server sort sends its columns, drops the old request and keeps the order it gets', async () => {
  const calls: { sort: SortState; signal: AbortSignal; answer: (rows: Item[]) => void }[] = [];
  const table = loadRows(
    ({ sort }, { signal }) =>
      new Promise((answer) => {
        calls.push({ sort, signal, answer });
      }),
    'server',
  );
  void table.refresh();
  table.sort.value = { name: 'asc' };
  await settle();
  assert.equal(calls.length, 2);
  assert.equal(calls[0]!.signal.aborted, true);
  assert.deepEqual(calls[1]!.sort, { name: 'asc', size: null });

  calls[1]!.answer([items[1]!, items[0]!]);
  calls[0]!.answer([items[2]!]);
  await settle();
  assert.deepEqual(table.rows.value.map(({ id }) => id), [2, 1]);
  assert.equal(table.status.value, 'success');

  table.sort.value = { name: 'asc' };
  await settle();
  table.sort.value = { name: 'asc', size: null };
  await settle();
  assert.equal(calls.length, 2, 'equal sorts ask for nothing');
  void table.refresh();
  table.scope.stop();
  assert.equal(calls[2]!.signal.aborted, true);
});

test('a server multi-sort sends every column in the order the columns were added', async () => {
  const sent: SortState[] = [];
  const table = loadRows(async ({ sort }) => {
    sent.push(sort);
    return items;
  }, 'server');

  const id: DataTableColumn<Item> = { id: 'id', header: 'Id', sortable: true };
  for (const column of [id, name, size]) {
    table.sort.value = ui.nextSort(table.sort.value, column, { additive: true });
    await settle();
  }
  assert.deepEqual(Object.entries(sent.at(-1)!), [['id', 'asc'], ['name', 'asc'], ['size', 'desc']]);
  assert.equal(sent.length, 3);
  table.scope.stop();
});

test('a client sort loads once and sorts what it got', async () => {
  let calls = 0;
  const table = loadRows(async () => {
    calls += 1;
    return items;
  }, 'client');
  await table.refresh();
  table.sort.value = { name: 'asc' };
  await settle();
  assert.equal(calls, 1);
  assert.deepEqual(table.rows.value.map(({ id }) => id), [4, 1, 3, 2]);
  table.scope.stop();
});

test('a failed load says why and a refresh recovers', async () => {
  let fail = true;
  const table = loadRows(async () => {
    if (fail) {
      throw new Error('asleep');
    }
    return items;
  }, 'server');
  await table.refresh();
  assert.equal(table.status.value, 'error');
  assert.equal((table.error.value as Error).message, 'asleep');
  fail = false;
  await table.refresh();
  assert.equal(table.status.value, 'success');
  assert.equal(table.rows.value.length, 4);
  table.scope.stop();
});

test('a translator gets every code with its parameters', async () => {
  const html = await render({
    items,
    multiSort: true,
    sort: { size: 'desc', name: 'asc' },
    translate: (code: string, params: object) => `<${code} ${JSON.stringify(params)}>`,
  });
  assert.match(html, /dataTable\.positionDescending {&quot;position&quot;:1}/);
  assert.match(html, /dataTable\.positionAscending {&quot;position&quot;:2}/);
  assert.match(html, /dataTable\.multiSortHint {}/);
});

test('a provided translator speaks for every table, and a table can have its own', async () => {
  /**
   * Renders an empty table below a provider of the given settings.
   */
  function renderBelow(provided: Parameters<I18nModule['provideUiI18n']>[0], props: object = {}) {
    const component = ui.DataTable as unknown as Parameters<typeof h>[0];
    const app = createSSRApp({
      render: () => h(component, { columns, itemKey: 'id', items: [], ...props }),
    });
    i18n.provideUiI18n(provided, app);
    return renderToString(app);
  }

  const translate = (code: string) => `app ${code}`;
  assert.match(await renderBelow({ translate }), /app dataTable\.empty/);
  const own = await renderBelow({ translate }, { translate: () => 'mine' });
  assert.match(own, /mine/);
  assert.doesNotMatch(own, /app dataTable/);
});

test('the locale writes dates, and names can be functions', async () => {
  const html = await render({
    columns: [{ id: 'at', header: () => 'When' }],
    itemKey: 'at',
    items: [{ at: new Date(2026, 11, 4) }],
    locale: 'it-IT',
  });
  assert.match(html, /When/);
  assert.match(html, /4 dic 2026/);
});

test('a change of page, size or sort asks the server once, with everything it needs', async () => {
  const queries: DataTableQuery[] = [];
  const table = loadRows(async (query) => {
    queries.push(query);
    return { items: items.slice(0, 2), total: 9 };
  }, 'server', { number: 1, size: 2 });
  await table.refresh();
  assert.deepEqual(queries.at(-1)!.page, { number: 1, size: 2 });
  assert.equal(table.pageCount.value, 5);
  assert.equal(table.hasNext.value, true);

  table.askedPage.value = { number: 5, size: 2 };
  await settle();
  assert.deepEqual(queries.at(-1)!.page, { number: 5, size: 2 });
  assert.equal(table.hasNext.value, false);

  table.askedPage.value = { number: 1, size: 4 };
  table.sort.value = { size: 'desc' };
  await settle();
  assert.equal(queries.length, 3, 'changes made together make one request');
  assert.deepEqual(queries.at(-1), {
    sort: { size: 'desc', name: null },
    filters: {},
    search: '',
    page: { number: 1, size: 4 },
  });

  table.askedPage.value = { number: 1, size: 4 };
  await settle();
  assert.equal(queries.length, 3, 'an equal page asks for nothing');
  table.scope.stop();
});

test('the rows shown keep their page until the next one arrives', async () => {
  const answers: ((rows: { items: Item[]; hasNext: boolean }) => void)[] = [];
  const table = loadRows(
    () => new Promise((answer) => { answers.push(answer); }),
    'server',
    { number: 1, size: 2 },
  );
  void table.refresh();
  answers[0]!({ items: [items[0]!, items[1]!], hasNext: true });
  await settle();
  assert.equal(table.pageCount.value, undefined);
  assert.equal(table.hasNext.value, true);

  table.askedPage.value = { number: 2, size: 2 };
  await settle();
  assert.equal(table.shownPage.value!.number, 1);
  assert.equal(table.hasNext.value, false, 'nobody knows yet what follows page 2');
  answers[1]!({ items: [items[2]!], hasNext: false });
  await settle();
  assert.equal(table.shownPage.value!.number, 2);
  assert.deepEqual(table.rows.value.map(({ id }) => id), [3]);
  table.scope.stop();
});

test('a client page is cut after sorting and asks for nothing', async () => {
  let calls = 0;
  const table = loadRows(async ({ page }) => {
    calls += 1;
    assert.equal(page, undefined);
    return items;
  }, 'client', { number: 1, size: 2 });
  await table.refresh();
  table.sort.value = { name: 'asc' };
  table.askedPage.value = { number: 2, size: 2 };
  await settle();
  assert.deepEqual(table.rows.value.map(({ id }) => id), [3, 2]);
  assert.equal(table.total.value, 4);
  assert.equal(calls, 1);
  table.scope.stop();
});

test('a new page size stays on the first row shown', () => {
  assert.deepEqual(ui.resizePage({ number: 3, size: 10 }, 5), { number: 5, size: 5 });
  assert.deepEqual(ui.resizePage({ number: 5, size: 5 }, 20), { number: 2, size: 20 });
  assert.deepEqual(ui.resizePage({ number: 0, size: NaN }, 0), { number: 1, size: 1 });
});

test('a table with a page shows its bar, and one without shows every row', async () => {
  const paged = await render({ items, page: { number: 2, size: 3 }, pageSizes: [3, 6] });
  assert.equal(paged.match(/<tr/g)?.length, 2);
  assert.match(paged, /dataTable\.pageRange/);
  assert.match(paged, /dataTable\.pageSize/);
  assert.match(paged, /role="combobox"/);
  assert.match(paged, /<input[^>]*value="2"/);

  const whole = await render({ items });
  assert.equal(whole.match(/<tr/g)?.length, 5);
  assert.doesNotMatch(whole, /pagination/);
  assert.doesNotMatch(await render({ items: [], page: { number: 1, size: 3 } }), /pagination/);
});

test('the page is a field when the pages are counted, and text when they are not', async () => {
  const page = { number: 2, size: 4 };
  assert.match(await render({ items, page, total: 40, mode: 'server' }), /pagination\.count/);
  const open = await render({ items, page, mode: 'server' });
  assert.doesNotMatch(open, /<input/);
  assert.match(open, /pagination\.page 2/);
});

test('a compact table splits its columns, and always keeps one in the row', () => {
  const split = (list: readonly DataTableColumn<Item>[]) => {
    const { visible, details } = ui.splitColumns(list);
    return [visible, details].map((side) => side.map(({ id }) => id));
  };
  assert.deepEqual(split(columns), [['id'], ['name', 'size']]);
  assert.deepEqual(
    split([{ ...columns[0]!, compact: 'hidden' }, { ...name, compact: 'visible' }, size]),
    [['name'], ['size']],
  );
  assert.deepEqual(split([name, size]), [['name'], ['size']]);
});

test('a compact row opens to list its other columns, with their presenters', async () => {
  const props = { items, compactBelow: Infinity, expanded: [2] };
  const html = await render(props, { 'cell-size': ({ value }: { value: number }) => `${value} kg` });
  assert.equal(html.match(/<tr/g)?.length, 6);
  assert.equal(html.match(/aria-expanded="true"/g)?.length, 1);
  assert.match(html, /<dt>Size<\/dt>/);
  assert.equal(html.match(/ kg/g)?.length, 1);
  assert.match(html, /dataTable\.sort/);

  const custom = await render(props, { details: ({ item }: { item: Item }) => `about ${item.id}` });
  assert.match(custom, /about 2/);
  assert.doesNotMatch(custom, /<dl/);
});

test('a table is not compact unless asked, nor before its width is known', async () => {
  for (const compactBelow of [undefined, 600]) {
    const html = await render({ items, compactBelow, expanded: [2] });
    assert.doesNotMatch(html, /aria-expanded/);
    assert.equal(html.match(/<tr/g)?.length, 5);
  }
});

test('rows are selected one at a time, in a run or by the page, across pages', () => {
  const selected = runtime.ref<readonly PropertyKey[]>([9]);
  let keys = [1, 2, 3, 4];
  const table = selectionModule.useDataTableSelection({ selected, keys: () => keys });

  table.toggle(3, false);
  table.toggle(1, true);
  assert.deepEqual(selected.value, [9, 3, 1, 2]);
  assert.equal(table.pageState.value, 'indeterminate');

  table.togglePage();
  assert.deepEqual(selected.value, [9, 3, 1, 2, 4]);
  assert.equal(table.pageState.value, true);
  table.togglePage();
  assert.deepEqual(selected.value, [9]);

  table.toggle(2, false);
  keys = [5, 6];
  table.toggle(6, true);
  assert.deepEqual(selected.value, [9, 2, 6], 'a run does not start on another page');
  table.clear();
  assert.deepEqual(selected.value, []);
});

test('an action gets the ids, runs alone, and keeps its error until the selection changes', async () => {
  const selected = runtime.ref<readonly PropertyKey[]>([1, 2]);
  const isHeld = runtime.ref(true);
  const seen: unknown[] = [];
  let fail: (reason: Error) => void = () => {};
  const slow = ui.defineBulkAction<number>({
    id: 'slow',
    label: () => 'Slow',
    run: ({ ids }) => {
      seen.push(ids);
      return new Promise((_, reject) => {
        fail = reject;
      });
    },
  });
  const scope = runtime.effectScope();
  const bulk = scope.run(() => bulkModule.useDataTableBulk({
    actions: () => [slow],
    selected,
    table: () => ({ refresh: async () => {}, clearSelection: () => {}, busy: false }),
    isHeld: () => isHeld.value,
  }))!;

  bulk.scopes.value[0]!.scope.run();
  assert.equal(seen.length, 0, 'nothing starts while the host is at work');
  isHeld.value = false;
  bulk.scopes.value[0]!.scope.run();
  bulk.scopes.value[0]!.scope.run();
  assert.deepEqual(seen, [[1, 2]]);
  assert.equal(bulk.scopes.value[0]!.scope.running, true);

  const reason = new Error('no');
  fail(reason);
  await settle();
  assert.equal(bulk.busy.value, false);
  assert.equal(bulk.error.value, reason);

  selected.value = [1];
  await settle();
  assert.equal(bulk.error.value, undefined);
  selected.value = [];
  bulk.scopes.value[0]!.scope.run();
  assert.equal(seen.length, 1, 'nothing runs on no rows');
  scope.stop();
});

test('actions bring the checkboxes, and a selection brings the bar', async () => {
  const bulkActions = [{ id: 'archive', label: 'Archive', run: () => {} }];
  const checkboxes = (html: string) => html.match(/role="checkbox"/g)?.length ?? 0;

  assert.equal(checkboxes(await render({ items })), 0);
  assert.equal(checkboxes(await render({ items, bulkActions: [] })), 0);
  assert.equal(checkboxes(await render({ items, selectable: true })), 5);

  const idle = await render({ items, bulkActions });
  assert.equal(checkboxes(idle), 5);
  assert.doesNotMatch(idle, /Archive/);

  const html = await render({ items, bulkActions, selected: [2, 99] });
  assert.match(html, /dataTable\.selected/);
  assert.match(html, /Archive/);
  assert.equal(html.match(/<tr[^>]*data-state="selected"/g)?.length, 1);

  const icon = { render: () => runtime.h('svg') };
  const small = await render({
    items,
    bulkActions: [{ ...bulkActions[0], icon, iconOnly: true }],
    selected: [2],
  });
  assert.match(small, /<button[^>]*aria-label="Archive"/);
  assert.doesNotMatch(small, />\s*Archive\s*</);

  const drawn = await render(
    { items, bulkActions, selected: [2] },
    { 'bulk-archive': ({ label, count }: { label: string; count: number }) => `${label} ${count}!` },
  );
  assert.match(drawn, /Archive 1!/);

  const some = await render({ items, selectable: (item: Item) => item.id > 2 });
  assert.equal(some.match(/<button[^>]*role="checkbox"[^>]*\sdisabled/g)?.length, 2);
});

test('each type of filter lets through what it says, and missing values never', () => {
  const day = (date: number) => new Date(2026, 11, date, 23, 30);
  const rows = [
    { id: 1, name: 'Élan', kind: 'x', size: 5, when: day(1) },
    { id: 2, name: 'Plan', kind: 'y', size: 0, when: day(2) },
    { id: 3, name: null, kind: null, size: null, when: null },
  ];
  const typed: readonly DataTableColumn<(typeof rows)[number]>[] = [
    { id: 'name', header: 'Name', filter: 'text' },
    { id: 'kind', header: 'Kind', filter: { type: 'options', options: ['x', 'y'] } },
    { id: 'size', header: 'Size', filter: 'number' },
    { id: 'when', header: 'When', filter: 'date' },
    { id: 'odd', header: 'Odd', filter: { match: (row, odd) => (row.id % 2 === 1) === odd } },
  ];
  const ids = (filters: object) =>
    ui.filterItems(rows, { ...filters }, typed).map(({ id }) => id);

  assert.deepEqual(ids({ name: ' elan ' }), [1]);
  assert.deepEqual(ids({ name: 'LAN' }), [1, 2]);
  assert.deepEqual(ids({ kind: ['y'] }), [2]);
  assert.deepEqual(ids({ size: { from: 0 } }), [1, 2]);
  assert.deepEqual(ids({ size: { from: null, to: 4 } }), [2]);
  assert.deepEqual(ids({ when: { from: '2026-12-02', to: '2026-12-02' } }), [2]);
  assert.deepEqual(ids({ odd: true }), [1, 3]);
  assert.deepEqual(ids({ name: 'lan', kind: ['x'] }), [1]);
  assert.deepEqual(ids({ name: ' ', kind: [], size: { from: null }, when: null }), [1, 2, 3]);
  assert.deepEqual(ids({ unknown: 'x' }), [1, 2, 3]);
});

test('a filter and the page it resets reach the backend in one request', async () => {
  const filters = runtime.ref<Record<string, unknown>>({});
  const search = runtime.ref('');
  const page = runtime.ref<PageState>({ number: 3, size: 2 });
  const seen: DataTableQuery[] = [];
  const scope = runtime.effectScope();
  const table = scope.run(() => rowsModule.useDataTableRows<Item>({
    items: () => undefined,
    load: () => async (query) => {
      seen.push(query);
      return { items, total: 9 };
    },
    columns: () => columns,
    sort: () => ({}),
    filters: () => filters.value,
    search: () => search.value,
    page: () => page.value,
    total: () => undefined,
    mode: () => 'server',
    locale: () => undefined,
  }))!;
  await table.refresh();

  filters.value = { name: 'a', size: { from: null } };
  page.value = { number: 1, size: 2 };
  await settle();
  assert.equal(seen.length, 2);
  assert.deepEqual(seen[1]!.filters, { name: 'a' });
  assert.equal(seen[1]!.page!.number, 1);

  filters.value = { name: 'a', other: '' };
  search.value = '  ';
  await settle();
  assert.equal(seen.length, 2, 'an empty filter or search asks for nothing');

  search.value = ' b ';
  await settle();
  assert.equal(seen.length, 3);
  assert.equal(seen[2]!.search, 'b');
  scope.stop();
});

test('the search finds every word in any column, as it is written', () => {
  const rows = [
    { id: 1, name: 'Élan Atelier', when: new Date(2026, 11, 2), secret: 'fox' },
    { id: 2, name: 'Moss Press', when: null, secret: 'owl' },
  ];
  const searched: readonly DataTableColumn<(typeof rows)[number]>[] = [
    { id: 'name', header: 'Name' },
    { id: 'when', header: 'When' },
    { id: 'secret', header: 'Secret', searchable: false },
  ];
  const ids = (text: string) => ui.searchItems(rows, text, searched, 'en').map(({ id }) => id);

  assert.deepEqual(ids('dec elan'), [1]);
  assert.deepEqual(ids('elan press'), []);
  assert.deepEqual(ids('owl'), []);
  assert.deepEqual(ids('  '), [1, 2]);
});

test('a filter says in its name what it lets through', async () => {
  const typed = [
    { id: 'name', header: 'Name', filter: 'text' as const },
    {
      id: 'size',
      header: 'Size',
      filter: {
        type: 'options' as const,
        options: [{ value: 1, label: 'One' }, { value: 2, label: 'Two' }, { value: 3, label: 'Six' }],
      },
    },
  ];
  /**
   * The table with an icon for each filter.
   */
  const show = (filters: object) =>
    render({ items, columns: typed, filterDisplay: 'heading', filters });

  assert.match(await show({ name: 'a' }), /"dataTable\.filterColumn: a"/);
  assert.match(await show({ size: [2] }), /"dataTable\.filterColumn: Two"/);
  assert.match(await show({ size: [1, 2, 3] }), /"dataTable\.filterColumn: One \+2"/);
  assert.doesNotMatch(await show({}), /dataTable\.filterColumn: /);
});

test('the filters are behind one button that counts them, or in the headings', async () => {
  const typed = [
    { id: 'name', header: 'Name', filter: 'text' as const },
    { id: 'size', header: 'Size', filter: 'number' as const },
  ];
  const parts = async (props: object) => {
    const [bar, table] = (await render({ items, columns: typed, filters: { name: 'a' }, ...props }))
      .split('<table');
    return { bar: bar!.replace(/<[^>]*>/g, ' '), table: table! };
  };

  const menu = await parts({});
  assert.match(menu.bar, /dataTable\.filter\s+1/);
  assert.doesNotMatch(menu.bar, /Name|Size|clearFilters/);
  assert.doesNotMatch(menu.table, /data-table-filter-icon/);

  const heading = await parts({ filterDisplay: 'heading' });
  assert.doesNotMatch(heading.bar, /Name|dataTable\.filter/);
  assert.match(heading.table, /aria-label="dataTable\.filterColumn: a"/);
});

test('the bar has a search only when asked, and nothing matching offers a way back', async () => {
  assert.doesNotMatch(await render({ items, columns }), /data-table-filters/);
  assert.match(await render({ items, columns, searchable: true }), /role="search"/);

  const none = await render({ items, columns, searchable: true, search: 'zzz' });
  assert.match(none, /dataTable\.noMatches/);
  assert.match(none, /dataTable\.clearFilters/);
});
