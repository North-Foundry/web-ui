import { type DropTarget, findDropTarget, markDropTarget } from './Droppable';

/**
 * Classes of the layer that follows the pointer.
 */
const replicaClasses = 'fixed top-0 left-0 z-50 pointer-events-none';

/**
 * Classes added to the copy of the dragged block. Over a place that accepts it the copy, though not
 * the count, lets the name below show through.
 */
const copyClasses = 'h-full rounded border opacity-80 shadow-float in-data-accepted:opacity-30';

/**
 * Classes of the count beside the pointer.
 */
const countClasses = `
  absolute

  min-w-5
  px-1.5

  rounded-full

  bg-primary

  text-center
  text-xs
  leading-5
  font-medium
  text-primary-foreground
  tabular-nums
`;

/**
 * Where a press edits text or moves a thumb, so it never starts a drag.
 */
const EDITABLE = 'input, textarea, select, [contenteditable], [role=slider]';

/**
 * Presses already followed by a draggable, so one that holds another leaves them alone.
 */
const claimed = new WeakSet<Event>();

/**
 * The pointer must travel this many pixels before a press becomes a drag, so an ordinary click
 * stays a click.
 */
const DRAG_SLOP = 5;

/**
 * Milliseconds a refused replica takes to travel back, then to fade out over its source.
 */
const RETURN_DURATION = 260;
const FADE_DURATION = 160;

export interface DragOptions {
  /**
   * The element that is copied and follows the pointer.
   */
  source: HTMLElement;

  /**
   * How many objects are being dragged; more than one is shown as a badge on the replica.
   */
  count: number;

  /**
   * Tells whether what is dragged can be dropped on a destination.
   */
  accepts: (destination: unknown) => boolean;

  /**
   * Receives the accepted destination on release.
   */
  drop: (destination: unknown) => void;
}

/**
 * Builds the picture that follows the pointer: an inert copy of the source, with the count next to
 * the pointer when there are several.
 */
function createReplica(
  event: PointerEvent,
  { source, count }: DragOptions,
  bounds: DOMRect,
): HTMLElement {
  const copy = source.cloneNode(true) as HTMLElement;
  for (const element of [copy, ...copy.querySelectorAll('[id]')]) {
    element.removeAttribute('id');
  }
  copy.classList.add(...copyClasses.split(' '));
  copy.style.contentVisibility = 'visible';

  const replica = document.createElement('div');
  replica.setAttribute('data-slot', 'draggable-replica');
  replica.setAttribute('aria-hidden', 'true');
  replica.inert = true;
  replica.className = replicaClasses;
  replica.style.width = `${bounds.width}px`;
  replica.style.height = `${bounds.height}px`;
  replica.append(copy);

  if (count > 1) {
    const badge = document.createElement('span');
    badge.className = countClasses;
    badge.textContent = String(count);
    badge.style.left = `${event.clientX - bounds.left + 12}px`;
    badge.style.top = `${event.clientY - bounds.top + 8}px`;
    replica.append(badge);
  }
  return replica;
}

/**
 * Swallows the click that the browser produces when the dragging button is released, wherever it
 * lands.
 */
function suppressReleaseClick(): void {
  const listeners = new AbortController();
  const capture = { capture: true, signal: listeners.signal };

  /**
   * Stops listening once the click that belongs to this release, if any, has been dispatched.
   */
  const finish = () => {
    setTimeout(() => listeners.abort());
  };

  window.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      event.stopPropagation();
    },
    capture,
  );
  window.addEventListener('pointerup', finish, capture);
  window.addEventListener('pointercancel', finish, capture);
  window.addEventListener('pointerdown', () => listeners.abort(), capture);
}

/**
 * Whether a press can become a drag: the main mouse button, on nothing that needs the press itself.
 * Ctrl-click opens the context menu on macOS.
 */
function startsDrag(event: PointerEvent): boolean {
  const editable = event.target instanceof Element && event.target.closest(EDITABLE);

  return (
    event.pointerType === 'mouse'
    && event.button === 0
    && !event.ctrlKey
    && !editable
    && !claimed.has(event)
  );
}

/**
 * Follows a mouse press on an element until it is released, turning it into a drag once the pointer
 * moves. Released on a destination that accepts it, it drops there; anywhere else, or with Escape,
 * the replica travels back to its source and fades out. With reduced motion the replica disappears
 * at once. Returns a function that cancels the press or the drag, or nothing when the press is not
 * one to follow.
 */
export function startDrag(event: PointerEvent, options: DragOptions): (() => void) | undefined {
  if (!startsDrag(event)) {
    return undefined;
  }
  claimed.add(event);

  const { source, accepts, drop } = options;
  const listeners = new AbortController();
  const capture = { capture: true, signal: listeners.signal };
  const root = document.documentElement;
  const bounds = source.getBoundingClientRect();
  let replica: HTMLElement | null = null;
  let position = { x: bounds.left, y: bounds.top };
  let over: DropTarget | null = null;

  /**
   * The transform that puts the replica at a point of the viewport.
   */
  const transformAt = (x: number, y: number) => `translate(${x}px, ${y}px)`;

  /**
   * Moves the highlight to the destination under the pointer, if it accepts what is dragged.
   */
  function setOver(next: DropTarget | null): void {
    if (over?.element !== next?.element) {
      if (over) {
        markDropTarget(over.element, false);
      }
      if (next) {
        markDropTarget(next.element, true);
      }
      replica?.toggleAttribute('data-accepted', next !== null);
    }
    over = next;
  }

  /**
   * Begins the drag. The page element captures the pointer, so frames and list updates cannot
   * interrupt it.
   */
  function lift(): void {
    replica = createReplica(event, options, bounds);
    document.body.append(replica);
    root.setPointerCapture(event.pointerId);
    root.style.cursor = 'grabbing';
    suppressReleaseClick();
  }

  /**
   * Removes the replica after its closing animation, or at once when motion is reduced.
   */
  function dismiss(dropped: boolean): void {
    const element = replica;
    replica = null;
    if (!element) {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.remove();
      return;
    }

    const current = transformAt(position.x, position.y);
    if (dropped) {
      const fade = element.animate({ opacity: 0 }, { duration: FADE_DURATION, fill: 'forwards' });
      fade.onfinish = () => element.remove();
      return;
    }
    // The page may have scrolled meanwhile, so the source is measured again. A removed one keeps
    // its first place.
    const home = source.isConnected ? source.getBoundingClientRect() : bounds;
    const rest = transformAt(home.left, home.top);
    const travel = element.animate(
      { transform: [current, rest] },
      { duration: RETURN_DURATION, easing: 'ease-out', fill: 'forwards' },
    );
    travel.onfinish = () => {
      const fade = element.animate({ opacity: 0 }, { duration: FADE_DURATION, fill: 'forwards' });
      fade.onfinish = () => element.remove();
    };
  }

  /**
   * Stops following the pointer and restores the page.
   */
  function finish(dropped: boolean): void {
    if (listeners.signal.aborted) {
      return;
    }
    listeners.abort();
    setOver(null);
    if (replica) {
      replica.toggleAttribute('data-accepted', dropped);
      root.style.cursor = '';
    }
    dismiss(dropped);
  }

  /**
   * Ends without dropping.
   */
  const cancel = () => finish(false);

  window.addEventListener('pointermove', (move) => {
    if (move.pointerId !== event.pointerId) {
      return;
    }
    // The release went unnoticed, for example outside the window.
    if ((move.buttons & 1) === 0) {
      cancel();
      return;
    }
    const horizontal = move.clientX - event.clientX;
    const vertical = move.clientY - event.clientY;
    if (!replica) {
      if (Math.hypot(horizontal, vertical) < DRAG_SLOP) {
        return;
      }
      lift();
    }
    position = { x: bounds.left + horizontal, y: bounds.top + vertical };
    replica!.style.transform = transformAt(position.x, position.y);
    setOver(findDropTarget(move.clientX, move.clientY, accepts));
  }, capture);
  window.addEventListener('pointerup', (up) => {
    if (up.pointerId !== event.pointerId) {
      return;
    }
    const target = replica ? findDropTarget(up.clientX, up.clientY, accepts) : null;
    finish(target !== null);
    if (target) {
      drop(target.value);
    }
  }, capture);
  window.addEventListener('pointercancel', cancel, capture);
  window.addEventListener('blur', cancel, { signal: listeners.signal });
  window.addEventListener('keydown', (key) => {
    if (!replica || key.key !== 'Escape') {
      return;
    }
    key.preventDefault();
    key.stopPropagation();
    cancel();
  }, capture);
  return cancel;
}
