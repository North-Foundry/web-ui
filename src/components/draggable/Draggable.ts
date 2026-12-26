import { nextTick } from 'vue';

import { type DropTarget, findDropTarget, markDropTarget } from './Droppable';

/**
 * Classes of the layer that follows the pointer.
 */
const replicaClasses = 'fixed top-0 left-0 z-50 pointer-events-none';

/**
 * Classes added to the copy of the dragged block. Over a place that accepts it the copy, though not
 * the count, lets the name below show through. Its edge is an outline, since a border would move the
 * content off that of the block it lands on.
 */
const copyClasses = `
  h-full

  rounded

  opacity-90
  shadow-float
  transition-opacity
  outline-1
  -outline-offset-1
  outline-border

  in-data-accepted:opacity-50
`;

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
 * Finds the draggable blocks inside a place, to tell which one a drop brought there.
 */
const DRAGGABLE = '[data-draggable]';

/**
 * Milliseconds a released replica takes to travel to where it rests, then to give way to what is there.
 */
const TRAVEL_DURATION = 260;
const EFFECT_DURATION = 160;

const travelTiming = { duration: TRAVEL_DURATION, easing: 'ease-out', fill: 'forwards' } as const;

/**
 * How a released replica gives way to the block that arrived, once it has reached it. A block of
 * the replica's own size simply takes its place.
 */
export interface SoftLanding {
  /**
   * `fade` shrinks the replica to fit the block and fades one into the other; `morph` also takes
   * it from its own shape to that of the block; `none` replaces it at once.
   */
  effect?: 'fade' | 'morph' | 'none';

  /**
   * Milliseconds the effect takes, after the replica has arrived.
   */
  duration?: number;
}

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

  /**
   * Whether an accepted replica travels to where the drop put its block, instead of fading out
   * where it was released, and how it gives way to the block.
   */
  softLanding: boolean | SoftLanding;
}

/**
 * The transform that puts the replica at a point of the viewport, on whole device pixels: between
 * them its text would blur.
 */
function transformAt(x: number, y: number, scale = 1): string {
  const ratio = window.devicePixelRatio || 1;
  const [left, top] = [x, y].map((length) => Math.round(length * ratio) / ratio);
  return `translate(${left}px, ${top}px)${scale === 1 ? '' : ` scale(${scale})`}`;
}

/**
 * The transform that centres a replica on an area, shrunk when it would not fit inside.
 */
function transformInto(area: DOMRect, { width, height }: DOMRect): string {
  const scale = Math.min(1, area.width / width, area.height / height);
  return transformAt(
    area.left + (area.width - width) / 2,
    area.top + (area.height - height) / 2,
    scale,
  );
}

/**
 * Whether two areas of the viewport share any part.
 */
function overlaps(one: DOMRect, other: DOMRect): boolean {
  return (
    one.left < other.right
    && one.right > other.left
    && one.top < other.bottom
    && one.bottom > other.top
  );
}

/**
 * Fades a replica out where it is, then removes it.
 */
function fadeOut(replica: HTMLElement, duration = EFFECT_DURATION): void {
  const fade = replica.animate({ opacity: 0 }, { duration, fill: 'forwards' });
  fade.onfinish = () => replica.remove();
}

/**
 * Whether two areas have the same size, give or take the rounding of the layout.
 */
function alike(one: DOMRect, other: DOMRect): boolean {
  return Math.abs(one.width - other.width) < 1 && Math.abs(one.height - other.height) < 1;
}

/**
 * Moves a replica to where it rests, then hands it over.
 */
function travel(replica: HTMLElement, rest: string, arrive: () => void): void {
  const move = replica.animate({ transform: [replica.style.transform, rest] }, travelTiming);
  move.onfinish = arrive;
}

/**
 * Moves a replica onto a block of its own size. It turns solid on the way and gives its place to
 * the block, as fading over it would show both texts at once.
 */
function swap(replica: HTMLElement, rest: string): void {
  const copy = replica.firstElementChild!;
  // The start is spelled out: left implicit, it would follow the transition still running.
  const { opacity, boxShadow, outlineColor } = window.getComputedStyle(copy);
  copy.animate(
    {
      opacity: [opacity, '1'],
      boxShadow: [boxShadow, 'none'],
      outlineColor: [outlineColor, 'transparent'],
    },
    travelTiming,
  );
  travel(replica, rest, () => replica.remove());
}

/**
 * Moves a replica onto a block of another size, hidden until then, and plays the effect that turns
 * one into the other.
 */
function transformOnto(
  replica: HTMLElement,
  bounds: DOMRect,
  block: Element,
  spot: DOMRect,
  { effect = 'fade', duration = EFFECT_DURATION }: SoftLanding,
): void {
  if (effect !== 'morph') {
    travel(replica, transformInto(spot, bounds), () => {
      if (effect === 'none') {
        replica.remove();
        return;
      }
      block.animate({ opacity: [0, 1] }, { duration });
      fadeOut(replica, duration);
    });
    return;
  }

  // Both keep the same centre and the same size as each other while one fades into the other.
  const [across, down] = [spot.width / bounds.width, spot.height / bounds.height];
  const rest = transformAt(
    spot.left + (spot.width - bounds.width) / 2,
    spot.top + (spot.height - bounds.height) / 2,
  );
  travel(replica, rest, () => {
    const timing = { duration, easing: 'ease-in-out' };
    block.animate(
      { transform: [`scale(${1 / across}, ${1 / down})`, 'none'], opacity: [0, 1] },
      timing,
    );
    const morph = replica.animate(
      { transform: [rest, `${rest} scale(${across}, ${down})`], opacity: [1, 0] },
      { ...timing, fill: 'forwards' },
    );
    morph.onfinish = () => replica.remove();
  });
}

/**
 * Lands a replica once the page shows the result of the drop: on the block that arrived in the
 * place, hidden until then, or into the place itself when it shows no such block.
 */
async function land(
  replica: HTMLElement,
  source: HTMLElement,
  bounds: DOMRect,
  place: Element,
  before: Set<Element>,
  landing: SoftLanding,
): Promise<void> {
  await nextTick();
  if (!place.isConnected) {
    fadeOut(replica);
    return;
  }

  const area = place.getBoundingClientRect();
  const arrived = [...place.querySelectorAll(DRAGGABLE)].find((block) => !before.has(block))
    ?? (place.contains(source) ? source : undefined);
  const spot = arrived?.getBoundingClientRect();
  // A block scrolled out of its place would draw the replica away from it.
  if (arrived && spot && overlaps(spot, area)) {
    replica.toggleAttribute('data-accepted', false);
    arrived.animate({ opacity: [0, 0] }, { duration: TRAVEL_DURATION });
    if (alike(spot, bounds)) {
      swap(replica, transformInto(spot, bounds));
    } else {
      transformOnto(replica, bounds, arrived, spot, landing);
    }
    return;
  }

  const sink = replica.animate(
    { transform: [replica.style.transform, transformInto(area, bounds)], opacity: [1, 1, 0] },
    travelTiming,
  );
  sink.onfinish = () => replica.remove();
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
  copy.classList.add(...copyClasses.trim().split(/\s+/));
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
 * moves. Released on a destination that accepts it, it drops there and the replica lands softly or
 * fades out; anywhere else, or with Escape, the replica travels back to its source. With reduced
 * motion the replica disappears at once. Returns a function that cancels the press or the drag, or
 * nothing when the press is not one to follow.
 */
export function startDrag(event: PointerEvent, options: DragOptions): (() => void) | undefined {
  if (!startsDrag(event)) {
    return undefined;
  }
  claimed.add(event);

  const { source, accepts, drop, softLanding } = options;
  const listeners = new AbortController();
  const capture = { capture: true, signal: listeners.signal };
  const root = document.documentElement;
  const bounds = source.getBoundingClientRect();
  let replica: HTMLElement | null = null;
  let over: DropTarget | null = null;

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
   * Stops following the pointer and restores the page. Returns the replica left to animate, if
   * any: with reduced motion it is removed here.
   */
  function release(): HTMLElement | null {
    listeners.abort();
    setOver(null);
    if (!replica) {
      return null;
    }
    root.style.cursor = '';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      replica.remove();
      return null;
    }
    return replica;
  }

  /**
   * Ends without dropping: the replica goes back to its source.
   */
  function cancel(): void {
    if (listeners.signal.aborted) {
      return;
    }
    const released = release();
    if (released) {
      // The page may have scrolled meanwhile, so the source is measured again. A removed one keeps
      // its first place.
      const home = source.isConnected ? source.getBoundingClientRect() : bounds;
      if (source.isConnected && alike(home, bounds)) {
        swap(released, transformInto(home, bounds));
      } else {
        travel(released, transformInto(home, bounds), () => fadeOut(released));
      }
    }
  }

  /**
   * Ends on a destination that accepts what is dragged.
   */
  function dropOn({ element, value }: DropTarget): void {
    const released = release();
    released?.toggleAttribute('data-accepted', true);
    if (!released || !softLanding) {
      if (released) {
        fadeOut(released);
      }
      drop(value);
      return;
    }

    const before = new Set(element.querySelectorAll(DRAGGABLE));
    try {
      drop(value);
    } finally {
      void land(released, source, bounds, element, before, softLanding === true ? {} : softLanding);
    }
  }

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
    replica!.style.transform = transformAt(bounds.left + horizontal, bounds.top + vertical);
    setOver(findDropTarget(move.clientX, move.clientY, accepts));
  }, capture);
  window.addEventListener('pointerup', (up) => {
    if (up.pointerId !== event.pointerId) {
      return;
    }
    const target = replica ? findDropTarget(up.clientX, up.clientY, accepts) : null;
    if (target) {
      dropOn(target);
    } else {
      cancel();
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
