import { onScopeDispose, type Ref } from 'vue';
import type { CalendarContext } from './context';
import { addDays, daysBetween } from '../core/dates';
import { allDayDraft, sameTiming, shiftEvent, snapMinutes, timedDraft } from '../core/edit';
import type { CalendarDate, CalendarEvent, CalendarEventDraft } from '../core/model';

/** The date, and for time grid columns the minute, under the pointer. */
interface HitTarget {
  day: CalendarDate;
  minutes?: number;
}

type Gesture =
  | {
      type: 'move' | 'resize';
      event: CalendarEvent;
      next: CalendarEvent;
      origin: HitTarget;
      x: number;
      y: number;
      started: boolean;
    }
  | {
      type: 'select';
      origin: HitTarget;
      draft?: CalendarEventDraft;
      x: number;
      y: number;
      started: boolean;
      pointerType: string;
    };

const DRAG_THRESHOLD = 4;
const SCROLL_EDGE = 32;
const SCROLL_STEP = 12;

/**
 * Drives dragging, resizing and range selection over a view whose date cells carry
 * `data-calendar-day`, and whose time grid columns also carry `data-calendar-timed`.
 * Touch input keeps native scrolling: a tap still selects a range, but entries are not dragged.
 */
export function useCalendarPointer(
  calendar: CalendarContext | undefined,
  container: Ref<HTMLElement | undefined>,
  scroller?: Ref<HTMLElement | undefined>,
) {
  let gesture: Gesture | undefined;
  let suppressClick = false;

  /**
   * Finds the date cell under a viewport point, and the minute within a time grid column.
   */
  function hitTest(x: number, y: number): HitTarget | undefined {
    const root = container.value;
    if (!root || !calendar) {
      return undefined;
    }
    for (const element of document.elementsFromPoint(x, y)) {
      const cell = element.closest<HTMLElement>('[data-calendar-day]');
      if (!cell || !root.contains(cell)) {
        continue;
      }
      const day = cell.dataset.calendarDay as CalendarDate;
      if (cell.dataset.calendarTimed === undefined) {
        return { day };
      }
      const { startMinutes, endMinutes } = calendar.timeGrid.value;
      const rect = cell.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
      return { day, minutes: startMinutes + ratio * (endMinutes - startMinutes) };
    }
    return undefined;
  }

  /**
   * Starts a gesture from a primary button press on an entry or on empty grid space.
   */
  function onPointerDown(event: PointerEvent): void {
    if (!calendar || event.button !== 0 || !event.isPrimary || calendar.surfaceOpen.value) {
      return;
    }
    const target = event.target as HTMLElement;
    const origin = hitTest(event.clientX, event.clientY);
    if (!origin) {
      return;
    }
    const entry = target.closest<HTMLElement>('[data-event-id]');
    if (entry) {
      const found = calendar.findEvent(entry.dataset.eventId ?? '');
      if (!found || event.pointerType === 'touch') {
        return;
      }
      const permissions = calendar.permissions(found);
      const type = target.closest('[data-calendar-resize]') ? 'resize' : 'move';
      if (!permissions[type]) {
        return;
      }
      if (type === 'resize') {
        event.preventDefault();
      }
      gesture = {
        type,
        event: found,
        next: found,
        origin,
        x: event.clientX,
        y: event.clientY,
        started: false,
      };
    } else {
      const control = target.closest('button, a, input, [data-calendar-ignore]');
      if (!calendar.selectable.value || control) {
        return;
      }
      if (event.pointerType !== 'touch') {
        event.preventDefault();
      }
      gesture = {
        type: 'select',
        origin,
        x: event.clientX,
        y: event.clientY,
        started: false,
        pointerType: event.pointerType,
      };
    }
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', onKeyDown, true);
  }

  /**
   * Updates the preview once the pointer has moved past the drag threshold.
   */
  function onPointerMove(event: PointerEvent): void {
    if (!gesture || !calendar) {
      return;
    }
    if (!gesture.started) {
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < DRAG_THRESHOLD) {
        return;
      }
      if (gesture.type === 'select' && gesture.pointerType === 'touch') {
        cancel();
        return;
      }
      gesture.started = true;
      calendar.interaction.value = {
        type: gesture.type,
        eventId: gesture.type === 'select' ? undefined : gesture.event.id,
      };
    }
    autoScroll(event.clientY);
    const hit = hitTest(event.clientX, event.clientY);
    if (!hit) {
      return;
    }
    if (gesture.type === 'select') {
      gesture.draft = selection(gesture.origin, hit);
      calendar.previewDraft(gesture.draft);
    } else {
      const next = moved(gesture.event, gesture.type, gesture.origin, hit);
      if (next) {
        gesture.next = next;
        calendar.preview(next);
      }
    }
  }

  /**
   * Commits the gesture, or treats an unmoved press on empty space as a click to create.
   */
  function onPointerUp(event: PointerEvent): void {
    const finished = gesture;
    cleanup();
    if (!finished || !calendar) {
      return;
    }
    if (!finished.started) {
      if (finished.type === 'select' && hitTest(event.clientX, event.clientY)) {
        calendar.selectRange(tap(finished.origin));
      }
      return;
    }
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    });
    if (finished.type === 'select') {
      calendar.previewDraft(undefined);
      if (finished.draft) {
        calendar.selectRange(finished.draft);
      }
      return;
    }
    calendar.preview(undefined);
    if (!sameTiming(finished.event, finished.next)) {
      calendar.change(finished.event, finished.next, finished.type === 'move' ? 'drag' : 'resize');
    }
  }

  /**
   * Cancels the gesture with Escape and restores the entry or selection.
   */
  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      cancel();
    }
  }

  /**
   * Abandons the gesture without reporting a change.
   */
  function cancel(): void {
    const abandoned = gesture;
    cleanup();
    if (abandoned?.started) {
      calendar?.preview(undefined);
      calendar?.previewDraft(undefined);
    }
  }

  /**
   * Removes the window listeners and the interaction state.
   */
  function cleanup(): void {
    gesture = undefined;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', cancel);
    window.removeEventListener('keydown', onKeyDown, true);
    if (calendar) {
      calendar.interaction.value = undefined;
    }
  }

  /**
   * Returns the dragged or resized entry for the current pointer position.
   */
  function moved(
    event: CalendarEvent,
    type: 'move' | 'resize',
    origin: HitTarget,
    hit: HitTarget,
  ): CalendarEvent | undefined {
    if (!calendar) {
      return undefined;
    }
    const snap = calendar.timeGrid.value.snapMinutes;
    let minutes = 0;
    if (origin.minutes !== undefined) {
      if (hit.minutes === undefined) {
        return undefined;
      }
      minutes = snapMinutes(hit.minutes - origin.minutes, snap);
    }
    const days = daysBetween(origin.day, hit.day);
    const next = shiftEvent(event, { days, minutes }, type === 'move' ? 'both' : 'end');
    if (type === 'resize' && next.kind !== 'all-day' && next.end === next.start) {
      return { ...next, end: shiftEvent(next, { minutes: snap }, 'end').end } as CalendarEvent;
    }
    return next;
  }

  /**
   * Returns the draft spanned by the press origin and the current pointer position.
   */
  function selection(origin: HitTarget, hit: HitTarget): CalendarEventDraft {
    const settings = calendar!.timeGrid.value;
    if (origin.minutes === undefined) {
      const [start, end] = origin.day <= hit.day ? [origin.day, hit.day] : [hit.day, origin.day];
      return allDayDraft(start, addDays(end, 1));
    }
    let current = hit.minutes ?? origin.minutes;
    if (hit.day > origin.day) {
      current = settings.endMinutes;
    } else if (hit.day < origin.day) {
      current = settings.startMinutes;
    }
    const step = settings.snapMinutes;
    const start = Math.floor(Math.min(origin.minutes, current) / step) * step;
    const end = Math.max(start + step, Math.ceil(Math.max(origin.minutes, current) / step) * step);
    return timedDraft(
      origin.day,
      start,
      Math.min(end, settings.endMinutes),
      calendar!.createKind.value,
    );
  }

  /**
   * Returns the draft for a click on empty space: one day, or the default length from the slot.
   */
  function tap(origin: HitTarget): CalendarEventDraft {
    if (origin.minutes === undefined) {
      return allDayDraft(origin.day, addDays(origin.day, 1));
    }
    const settings = calendar!.timeGrid.value;
    const step = settings.snapMinutes;
    const start = Math.max(
      settings.startMinutes,
      Math.min(
        Math.floor(origin.minutes / step) * step,
        settings.endMinutes - settings.createMinutes,
      ),
    );
    const end = Math.min(start + settings.createMinutes, settings.endMinutes);
    return timedDraft(origin.day, start, end, calendar!.createKind.value);
  }

  /**
   * Scrolls the time grid while the pointer is held near its top or bottom edge.
   */
  function autoScroll(y: number): void {
    const element = scroller?.value;
    if (!element) {
      return;
    }
    const rect = element.getBoundingClientRect();
    if (y < rect.top + SCROLL_EDGE) {
      element.scrollTop -= SCROLL_STEP;
    } else if (y > rect.bottom - SCROLL_EDGE) {
      element.scrollTop += SCROLL_STEP;
    }
  }

  /**
   * Swallows the click that follows a completed drag.
   */
  function onClickCapture(event: MouseEvent): void {
    if (suppressClick) {
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onScopeDispose(cleanup);

  return { onPointerDown, onClickCapture };
}
