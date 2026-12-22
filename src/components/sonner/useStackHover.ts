import { onBeforeUnmount } from 'vue';

/** How long toasts take to close the gap one of them leaves, by vue-sonner's timers, in ms. */
const settleTime = 700;

/**
 * Tells whether a point is over a stack of toasts, from the edge the stack stands on to its last
 * visible toast, the gaps included.
 */
function isOverStack(list: HTMLElement, { clientX, clientY }: MouseEvent): boolean {
  const { bottom, left, right, top } = list.getBoundingClientRect();
  const toasts = [...list.querySelectorAll('[data-sonner-toast][data-visible="true"]')];
  const boxes = toasts.map((toast) => toast.getBoundingClientRect());
  return (
    clientX >= left &&
    clientX <= right &&
    clientY >= Math.min(top, ...boxes.map((box) => box.top)) &&
    clientY <= Math.max(bottom, ...boxes.map((box) => box.bottom))
  );
}

/**
 * Keeps a spread stack of toasts open while the pointer is over the gap a toast has just left.
 *
 * vue-sonner folds the stack as soon as no toast is under the pointer. A toast swiped away or
 * closed leaves its place empty for a moment before the others move in, so the stack would fold
 * and spread again under a pointer that never left it, and the toasts would jump. The handler goes
 * on the toaster, where it runs before vue-sonner's own.
 */
export function useStackHover(): { onMouseleave: (event: MouseEvent) => void } {
  let hold: AbortController | undefined;

  /**
   * Follows the pointer until it is on a toast again or has left the stack, which then folds.
   */
  function watchPointer(list: HTMLElement, start: MouseEvent): void {
    const controller = new AbortController();
    const { signal } = controller;
    let last = start;
    hold = controller;

    /**
     * Lets vue-sonner know that the pointer has left, at a point that is over no stack.
     */
    function leave(): void {
      controller.abort();
      list.dispatchEvent(new MouseEvent('mouseleave', { clientX: -1, clientY: -1 }));
    }

    /**
     * Folds the stack if the pointer is no longer over it.
     */
    function check(): void {
      if (!isOverStack(list, last)) {
        leave();
      }
    }

    const timer = setTimeout(check, settleTime);
    signal.addEventListener('abort', () => clearTimeout(timer));
    list.addEventListener('mouseenter', () => controller.abort(), { signal });
    document.documentElement.addEventListener('mouseleave', leave, { signal });
    document.addEventListener(
      'mousemove',
      (event) => {
        last = event;
        check();
      },
      { signal },
    );
  }

  /**
   * Holds back the event while the pointer is still over the stack.
   */
  function onMouseleave(event: MouseEvent): void {
    const list = event.currentTarget as HTMLElement;
    hold?.abort();
    if (isOverStack(list, event)) {
      event.stopImmediatePropagation();
      watchPointer(list, event);
    }
  }

  onBeforeUnmount(() => hold?.abort());

  return { onMouseleave };
}
