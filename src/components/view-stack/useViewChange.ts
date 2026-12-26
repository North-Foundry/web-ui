import { type Ref, ref, watch } from 'vue';

import type { ViewDirection } from './ViewStack';

/** What is kept of a view that left, for when it comes back. */
interface LeftView {
  scrollTop: number;
  /** The id of the element that had the focus, if any. */
  focusId: string;
}

/** What is noted of a change before the page is updated. */
interface Change {
  area: HTMLElement | null;
  leaving: HTMLElement | null;
  scrollTop: number;
  hadFocus: boolean;
}

const FOCUSABLE = `:is(
  a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]
):not(:disabled, [tabindex='-1'], [type='hidden'])`;

/**
 * Tells which way the next view is, from the order of the views.
 */
export function viewDirection(views: readonly string[], from: string, to: string): ViewDirection {
  return views.indexOf(to) < views.indexOf(from) ? 'back' : 'forward';
}

/**
 * Finds what scrolls the element: the closest container that can, or the page.
 */
function scrollAreaOf(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) {
      return parent;
    }
  }
  return document.scrollingElement as HTMLElement | null;
}

/**
 * Follows a stack from view to view. Every view shares the scroll area around the stack, so a new
 * one starts from its top, and one that comes back is found where it was left. The focus follows
 * when it was in the view that leaves: to the first control of a new view, and back to the element
 * it left, found by its `id`, or to the view itself.
 */
export function useViewChange(
  view: () => string,
  stack: Readonly<Ref<HTMLElement | null>>,
  views: ReadonlyMap<string, () => HTMLElement | null>,
): Readonly<Ref<ViewDirection>> {
  const direction = ref<ViewDirection>('forward');
  const left = new Map<string, LeftView>();
  let change: Change | null = null;

  /**
   * Returns where the scroll area goes for a new view: up to the top of the stack if that is out of
   * sight, and nowhere otherwise.
   */
  function topOfStack(area: HTMLElement, root: HTMLElement): number {
    const areaTop = area === document.scrollingElement ? 0 : area.getBoundingClientRect().top;
    const margin = Number.parseFloat(getComputedStyle(area).scrollPaddingTop) || 0;
    const top = root.getBoundingClientRect().top - areaTop + area.scrollTop - margin;
    return Math.max(0, Math.min(area.scrollTop, top));
  }

  /**
   * Points a view's scale at the middle of what is in sight. `shift` is how far the view stands from
   * the top of the stack.
   */
  function setOrigin(element: HTMLElement, area: HTMLElement, root: HTMLElement, shift = 0): void {
    const areaTop = area === document.scrollingElement ? 0 : area.getBoundingClientRect().top;
    const middle = areaTop + area.clientHeight / 2 - root.getBoundingClientRect().top - shift;
    element.style.setProperty('--view-stack-origin', `${middle}px`);
  }

  /**
   * Moves the focus into the view that entered, without scrolling to it.
   */
  function moveFocus(entering: HTMLElement, returning: LeftView | undefined): void {
    const target = returning
      ? returning.focusId && entering.querySelector<HTMLElement>(`#${CSS.escape(returning.focusId)}`)
      : entering.querySelector<HTMLElement>(FOCUSABLE);
    (target || entering).focus({ preventScroll: true });
  }

  watch(view, (to, from) => {
    direction.value = viewDirection([...views.keys()], from, to);

    const leaving = views.get(from)?.() ?? null;
    const area = stack.value && scrollAreaOf(stack.value);
    const focused = document.activeElement;
    const hadFocus = !!leaving && leaving.contains(focused);
    change = { area, leaving, scrollTop: area?.scrollTop ?? 0, hadFocus };
    left.set(from, { scrollTop: change.scrollTop, focusId: (hadFocus && focused?.id) || '' });
  });

  watch(
    view,
    (to) => {
      const root = stack.value;
      const entering = views.get(to)?.();
      if (!change || !root || !entering) {
        return;
      }
      const { area, leaving, scrollTop, hadFocus } = change;
      const returning = direction.value === 'back' ? left.get(to) : undefined;
      change = null;

      if (area) {
        area.scrollTop = returning?.scrollTop ?? topOfStack(area, root);
        setOrigin(entering, area, root);
        if (leaving) {
          // The scroll area has just moved under the view that leaves, which must not jump with it.
          const shift = area.scrollTop - scrollTop;
          leaving.style.marginTop = `${shift}px`;
          setOrigin(leaving, area, root, shift);
        }
      }
      if (hadFocus) {
        moveFocus(entering, returning);
      }
    },
    { flush: 'post' },
  );

  return direction;
}
