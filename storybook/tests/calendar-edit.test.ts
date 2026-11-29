import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import type * as Edit from '../../src/components/calendar/core/edit.ts';
import type * as Layout from '../../src/components/calendar/core/layout.ts';
import type { CalendarEvent } from '../../src/components/calendar/core/model.ts';

/**
 * Runs with: yarn test
 *
 * A time zone with daylight saving time checks that day steps keep the wall-clock time.
 */
process.env.TZ = 'Europe/Rome';

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let edit: typeof Edit;
let layout: typeof Layout;

/**
 * Starts Vite so the tests can load the calendar modules through the workspace aliases.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  edit = (await server.ssrLoadModule(
    '/src/components/calendar/core/edit.ts',
  )) as typeof Edit;
  layout = (await server.ssrLoadModule(
    '/src/components/calendar/core/layout.ts',
  )) as typeof Layout;
});

/**
 * Closes the Vite server used to load the calendar source.
 */
afterAll(async () => {
  await server.close();
});

const floating: CalendarEvent = {
  id: 'floating',
  title: 'Late call',
  kind: 'floating',
  start: '2026-11-20T23:00:00',
  end: '2026-11-20T23:30:00',
};
const allDay: CalendarEvent = {
  id: 'all-day',
  title: 'Holiday',
  kind: 'all-day',
  start: '2026-11-20',
  end: '2026-11-22',
};

test('an intent reports preventDefault to the calendar', () => {
  const intent = edit.createIntent({ date: '2026-11-20' });
  assert.equal(intent.date, '2026-11-20');
  assert.equal(intent.defaultPrevented, false);
  intent.preventDefault();
  assert.equal(intent.defaultPrevented, true);
});

test('permissions follow the editable rule and the entry lock', () => {
  assert.deepEqual(edit.resolvePermissions(floating, false), {
    open: true,
    edit: false,
    move: false,
    resize: false,
    delete: false,
  });
  assert.equal(edit.resolvePermissions(floating, true).resize, true);
  assert.equal(edit.resolvePermissions({ ...floating, editable: false }, true).move, false);
  assert.deepEqual(edit.resolvePermissions(floating, { move: true }), {
    open: true,
    edit: false,
    move: true,
    resize: false,
    delete: false,
  });
  assert.equal(edit.resolvePermissions(floating, (event) => event.id === 'other').edit, false);
  assert.equal(edit.resolvePermissions(edit.allDayDraft('2026-11-20', '2026-11-21') as CalendarEvent, true).open, true);
});

test('floating entries move across midnight on a neutral axis', () => {
  const moved = edit.shiftEvent(floating, { minutes: 90 });
  assert.equal(moved.start, '2026-11-21T00:30:00');
  assert.equal(moved.end, '2026-11-21T01:00:00');
});

test('instant entries keep their wall time across a daylight saving change', () => {
  const start = new Date('2026-10-24T10:00:00').getTime();
  const event: CalendarEvent = {
    id: 'instant',
    title: 'Standup',
    kind: 'instant',
    start,
    end: start + 30 * 60_000,
  };
  const moved = edit.shiftEvent(event, { days: 1 });
  assert.equal(new Date(moved.start as number).getHours(), 10);
  assert.equal((moved.start as number) - start, 25 * 3_600_000);
});

test('resizing moves only the end and never before the start', () => {
  const longer = edit.shiftEvent(allDay, { days: 2 }, 'end');
  assert.equal(longer.start, '2026-11-20');
  assert.equal(longer.end, '2026-11-24');
  const collapsed = edit.shiftEvent(allDay, { days: -5 }, 'end');
  assert.equal(collapsed.end, '2026-11-21');
  const timed = edit.shiftEvent(floating, { minutes: -120 }, 'end');
  assert.equal(timed.end, timed.start);
});

test('date inputs show the last included day of all-day entries', () => {
  assert.equal(edit.boundaryInputValue(allDay, 'end'), '2026-11-21');
  assert.equal(edit.withBoundaryInput(allDay, 'end', '2026-11-25').end, '2026-11-26');
  assert.equal(edit.withBoundaryInput(floating, 'start', '2026-11-20T08:15').start, '2026-11-20T08:15:00');
  assert.equal(edit.withBoundaryInput(floating, 'start', 'invalid'), floating);
});

test('hidden weekdays are removed from week segments', () => {
  const week = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22'];
  const weekdays = week.slice(0, 5);
  const weekend: CalendarEvent = { ...allDay, id: 'weekend', start: '2026-11-21', end: '2026-11-23' };
  const segments = layout.projectSegments(layout.monthSegments([allDay, weekend], week), week, weekdays);
  assert.deepEqual(
    segments.map(({ event, start, span, continuesAfter }) => [event.id, start, span, continuesAfter]),
    [['all-day', 4, 1, true]],
  );
});
test('overlapping timed entries cascade instead of splitting the column', () => {
  const at = (time: string): CalendarEvent => ({
    ...floating,
    id: time,
    start: `2026-11-20T${time}:00`,
    end: `2026-11-20T${time.slice(0, 2)}:59:00`,
  });
  const placed = layout.cascadeEntries(
    layout.timedLayout([at('10:00'), at('10:30'), at('14:00')], '2026-11-20'),
  );
  const byId = Object.fromEntries(placed.map((entry) => [entry.event.id, entry]));
  assert.equal(byId['10:00']?.left, 0);
  assert.ok(Math.abs((byId['10:00']?.width ?? 0) - 0.85) < 1e-9);
  assert.equal(byId['10:30']?.left, 0.5);
  assert.equal(byId['10:30']?.width, 0.5);
  assert.ok((byId['10:30']?.layer ?? 0) > (byId['10:00']?.layer ?? 0));
  assert.deepEqual([byId['14:00']?.left, byId['14:00']?.width], [0, 1]);
});

test('timed entries of a day or longer join the all-day row', () => {
  assert.equal(layout.isMultiDayTimed(floating), false);
  assert.equal(
    layout.isMultiDayTimed({ ...floating, end: '2026-11-21T23:00:00' }),
    true,
  );
  assert.equal(layout.isMultiDayTimed(allDay), false);
});
