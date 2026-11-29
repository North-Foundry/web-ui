# Calendar

An extensible event calendar with month, week, day and agenda views. It can stay read-only or let
people create, move, resize, edit and delete entries. Every visual part can be replaced: entry
templates, the details and editor surfaces, the toolbar, the layout and the views themselves.

The calendar is controlled. It never changes `events`. It reports what the user wants to do, and
the host validates it, saves it and updates `events`.

## Usage

The calendar is styled with Tailwind utilities, like the other components; the theme stylesheet
is all the consuming app needs.

```css
@import 'tailwindcss';
@import '@north-foundry/web-ui/styles.css';
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import {
  CalendarRoot,
  type CalendarEntry,
  type CalendarEventChange,
  type CalendarEventDraft,
} from '@north-foundry/web-ui/calendar';

const events = ref<CalendarEntry[]>([]);

function create(draft: CalendarEventDraft) {
  events.value = [...events.value, { ...draft, id: crypto.randomUUID() } as CalendarEntry];
}

function change({ next }: CalendarEventChange) {
  events.value = events.value.map((event) => (event.id === next.id ? next : event));
}
</script>

<template>
  <CalendarRoot
    :events="events"
    editable
    selectable
    @event-create="create"
    @event-change="change"
    @event-delete="events = events.filter(({ id }) => id !== $event.id)"
  />
</template>
```

Apply changes synchronously, or optimistically before an API call, so a dragged entry does not
jump back while it is saved. Revert `events` if the save fails.

## Entries

Every entry has a stable `id` and a `title`. Optional fields include `description`, `location`,
`url`, `status`, `categories`, `metadata` (label/value pairs), `color` (a CSS color), `editable`
and `data`. The details render plain text and accept HTTP and HTTPS links.

| Kind       | Start and end                        | Interpretation                                                  |
| ---------- | ------------------------------------ | --------------------------------------------------------------- |
| `all-day`  | ISO dates `YYYY-MM-DD`               | Calendar dates with an exclusive end                            |
| `instant`  | Epoch milliseconds                   | Browser-local display, with optional source `timeZone` metadata |
| `floating` | ISO wall times `YYYY-MM-DDTHH:mm:ss` | Wall time in the supplied clock fields                          |

Supply one entry per visible occurrence. An end equal to the start marks a point event for timed
entries. For all-day entries, the end must be later than the start.

`CalendarEntry<TData>` types the host payload in `data`. `CalendarRoot` infers `TData` from
`events`, so slots and events receive typed entries.

## CalendarRoot

| Input              | Type                                                      | Default                         |
| ------------------ | --------------------------------------------------------- | ------------------------------- |
| `events`           | `readonly CalendarEntry<TData>[]`                         | Required                        |
| `v-model:date`     | `CalendarDate`                                            | Today                           |
| `v-model:view`     | `CalendarView`                                            | `month`                         |
| `views`            | built-in ids and `CalendarViewDefinition`s                | `['month', 'week', 'day', 'agenda']` |
| `locale`           | `string`                                                  | `en-US`                         |
| `messages`         | `CalendarMessageOverrides`                                | English or Italian, by locale   |
| `weekStartsOn`     | `number`, Sunday = 0                                      | Monday (1)                      |
| `hiddenDays`       | weekdays, Sunday = 0                                      | None                            |
| `editable`         | `boolean`, permissions, or a function of the entry        | `false`                         |
| `selectable`       | `boolean`                                                 | `false`                         |
| `surface`          | `auto`, `popover`, `dialog`, `sheet`, `none`              | `auto`                          |
| `dayView`          | a view id, or `false`                                     | `day`                           |
| `eventAttrs`       | `(entry) => attributes`                                   | None                            |
| `createKind`       | `instant` or `floating`                                   | `instant`                       |
| `createMinutes`    | length of a clicked entry                                 | `60`                            |
| `slotMinutes`      | minutes between time grid lines                           | `30`                            |
| `snapMinutes`      | drag, resize and keyboard step                            | `15`                            |
| `dayStartHour`     | first visible hour                                        | `0`                             |
| `dayEndHour`       | last visible hour                                         | `24`                            |
| `scrollTime`       | `HH:mm` shown when no entry is visible                    | `08:00`                         |
| `businessHours`    | `{ days?, start, end }`                                   | None                            |
| `maxMonthLanes`    | entry rows per week before "+n more"                      | `3`                             |
| `shortcuts`        | single-key shortcuts while focus is in the calendar       | `true`                          |
| `eventVariant`     | `filled` or `soft` timed entries                          | `filled`                        |

### Permissions

`editable` resolves to `{ open, edit, move, resize, delete }` for each entry. `true` allows
everything, `false` allows only opening the details, a partial object allows the listed actions,
and a function decides per entry. An entry with `editable: false` is always read-only.

`selectable` lets people click or drag over empty grid space to create an entry.

### Events

Intents carry `preventDefault()`. Cancel one to replace the calendar's default behaviour.

| Event               | Payload                                   | Default behaviour                     |
| ------------------- | ----------------------------------------- | ------------------------------------- |
| `range-change`      | `DateRange`                               | Request data for the visible dates    |
| `event-click`       | `CalendarEventIntent`                     | Opens the details surface             |
| `event-dblclick`    | `CalendarEventIntent`                     | None                                  |
| `event-contextmenu` | `CalendarEventIntent`                     | Cancelling it also hides the browser menu |
| `day-click`         | `CalendarDayIntent`                       | Opens the date in `dayView`           |
| `range-select`      | `CalendarRangeIntent`                     | Opens the editor with a draft         |
| `event-create`      | `CalendarEventDraft`                      | The host adds the entry               |
| `event-change`      | `{ event, next, source }`                 | The host replaces the entry           |
| `event-delete`      | `CalendarEntry`                           | The host removes the entry            |

`source` is `drag`, `resize`, `keyboard` or `editor`. `range-change` fires on mount and whenever
the visible dates change; `viewRange` and the view definitions compute the same half-open range.

### Slots

| Slot              | Scope                                                         | Replaces                                |
| ----------------- | ------------------------------------------------------------- | --------------------------------------- |
| default           | `{ date, view, range }`                                       | The toolbar and viewport layout         |
| `toolbar-actions` | `{ date, view, range }`                                       | Nothing; adds controls to the toolbar   |
| `notice`          | `{ date, view, range }`                                       | Nothing; adds a line above the views    |
| `overlay`         | `{ date, view, range }`                                       | Covers and disables the views           |
| `empty`           | `{ date, view, range }`                                       | The empty agenda message                |
| `event`           | `{ event, variant, day, title, clock, timeLabel, ... }`       | The content of each entry               |
| `event-details`   | `{ event, close, edit }`                                      | The details body                        |
| `event-actions`   | `{ event, close, edit }`                                      | Nothing; adds buttons to the details    |
| `event-menu`      | `{ event, close, edit }`                                      | Nothing; fills the details' ⋮ menu      |
| `event-editor`    | `{ mode, event, draft, submit, cancel, close }`               | The built-in editor form                |
| `day-cell`        | `{ date, today, inMonth }`                                    | Nothing; adds content beside a month date |

The `event` slot keeps the entry's button, so clicks, dragging and keyboard editing still work.
The editor calls `submit(draft)` to create or update an entry and `cancel()` to leave. Put
`DropdownMenuItem`s in `event-menu`; the menu appears only when the slot is supplied.

Without an `event-editor` slot, a new entry opens a quick form with its title and time, and
"More options" expands it to the full built-in editor.

### Toolbar

The toolbar follows Google Calendar: Today, previous and next arrows and the period title. On the
right are the `toolbar-actions` slot and a `DropdownMenu` listing the enabled views with their
shortcuts. To jump to any date, put a date picker in a sidebar or in `toolbar-actions` and call
`goTo(date)` on the calendar's template ref.

With `shortcuts`, and focus inside the calendar: T goes to today, J and K step forwards and
backwards, C opens the quick create form when `selectable` is set, and each view's `shortcut` key
opens it (M, W, D, A and X for the built-in views).

### Surface

`auto` opens details and the editor in a popover beside the entry, or in a bottom sheet on narrow
screens. `dialog` and `sheet` force one container. `none` leaves details and creation to the host:
listen to `event-click` and `range-select` and render your own panel.

### Template ref

A template ref typed as `CalendarRootExposed` offers `goTo(date, view?)`, `goToday()`,
`navigate(direction)`, `openEvent(id)`, `createEvent(draft)` and `close()`.

## Views

`views` accepts built-in ids and view definitions. The factories build common ones:

- `monthView()`, `weekView()`, `dayView()`, `agendaView()`
- `workWeekView()`: the week without Saturday and Sunday
- `timeGridView({ id, days, align })`: any number of days, aligned to the week or to the date
- `agendaView({ days })`: a list over a number of days

`defineCalendarView({ id, label, component, range, move, title })` adds a custom view. Its
component reads the calendar with `useCalendar()`: the visible `events`, `range`, `labels`,
`permissions` and the actions. Render entries with `CalendarEvent` to keep the calendar's click,
details and editing behaviour.

## Editing controls

- Drag an entry to move it; drag the lower edge of a timed entry, or the end of an all-day bar,
  to resize it. Moves snap to `snapMinutes`.
- Click or drag over empty space to select a range when `selectable` is set.
- With an entry focused, Alt and the arrow keys move it; add Shift to change its end. Changes are
  announced to assistive technology.
- Escape cancels a drag or selection.

Touch input keeps native scrolling: a tap creates or opens an entry, and entries are moved with the
editor or the keyboard.

## Composition

Put `CalendarToolbar`, `CalendarViewport` and your own elements in the default slot to change the
layout. `CalendarToolbar`, `CalendarMonthView`, `CalendarTimeGrid`, `CalendarAgendaView`,
`CalendarEvent`, `CalendarEventDetails` and `CalendarEventEditor` read the enclosing calendar, and
also work on their own when given their props.

The root adapts to its container width without horizontal scrolling. Set
`--calendar-timeline-max-height` on the root to control the timeline scroll height. Time grids
open at the current time when today is visible, and mark it with a line in today's column.
Overlapping entries cascade as in Google Calendar: each stays wide and the later one is drawn on
top. Entries shorter than 45 minutes put the title and time on one line, timed entries of a day or
longer join the all-day row, and an all-day row with more than three lines collapses behind a
toggle. Timed entries are filled with their `color`; set `--calendar-event-foreground` for a custom
text colour on light or dark entry colours. Each entry element carries `data-kind` and
`data-status`, and `eventAttrs` can add classes, styles or data attributes for host styling.

The public entry also exports date navigation, editing, ordering, overlap and layout helpers, to
prepare the same ranges or presentation data outside the calendar.

## Source layout

- `Calendar*.vue`: the components, next to `index.ts`, the public entry.
- `Calendar*.ts`: each component's classes, as constants and `cva` variants, next to its `.vue`.
- `core/`: logic with no rendering of its own: the entry model, dates, formatting, layout, editing
  helpers, messages and the view definitions.
- `composables/`: the calendar context (`useCalendar`), pointer gestures and slot rendering, shared
  by the components.

## Styling

The parts follow the shadcn-vue conventions of this package. Each renders a `data-slot` attribute
(`calendar`, `calendar-toolbar`, `calendar-month-view`, `calendar-time-grid`, `calendar-event`, …)
and accepts a `class` prop, merged with `cn`, so a host class overrides the built-in one. Their
classes come from `cva` variants that follow the props, such as `calendarEventVariants` for an
entry's presentation (`month`, `bar`, `timed`, `agenda`), appearance, and draft or drag state.

`CalendarRoot` is the `calendar` container, so the parts adapt to its width with
`@max-2xl/calendar:` variants rather than to the viewport.

A few CSS variables carry values that utilities cannot know in advance:

| Variable                         | Set by                         | Purpose                                       |
| -------------------------------- | ------------------------------ | --------------------------------------------- |
| `--calendar-event-color`         | each entry, from its `color`   | Entry colour; falls back to `--color-signal`  |
| `--calendar-event-foreground`    | the host, optionally           | Text colour on filled timed entries           |
| `--calendar-timeline-max-height` | the host, optionally           | Height of the time grid's scroll area         |
| `--calendar-hour`                | the time grid                  | Height of an hour row                         |
| `--calendar-gutter`              | the time grid                  | Width of the hour column                      |
| `--calendar-column-end`          | the time grid                  | Free space beside entries for creating        |
