import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startDrag } from '../../src/components/draggable/Draggable';
import { registerDroppable } from '../../src/components/draggable/Droppable';

interface FakeElement {
  attributes: Set<string>;
  animations: { frames: Record<string, unknown>; onfinish?: () => void }[];
  children: FakeElement[];
  removed: boolean;
  style: Record<string, string>;
  [key: string]: unknown;
}

let reducedMotion: boolean;
let underPointer: FakeElement | null;
let appended: FakeElement[];
let page: EventTarget;

/**
 * Creates the few element features a drag uses.
 */
function createElement(): FakeElement {
  const element: FakeElement = {
    attributes: new Set(),
    animations: [],
    children: [],
    removed: false,
    style: {},
    isConnected: true,
    parentElement: null,
    classList: { add: vi.fn(), toggle: vi.fn() },
    setAttribute: (name: string) => {
      element.attributes.add(name);
    },
    removeAttribute: (name: string) => {
      element.attributes.delete(name);
    },
    toggleAttribute: (name: string, on: boolean) => {
      if (on) {
        element.attributes.add(name);
      } else {
        element.attributes.delete(name);
      }
    },
    append: (child: FakeElement) => {
      element.children.push(child);
    },
    remove: () => {
      element.removed = true;
    },
    querySelectorAll: () => [],
    closest: () => element,
    cloneNode: () => createElement(),
    getBoundingClientRect: () => ({ left: 100, top: 50, width: 300, height: 40 }),
    setPointerCapture: vi.fn(),
    animate: (frames: Record<string, unknown>) => {
      const animation = { frames };
      element.animations.push(animation);
      return animation;
    },
  };
  return element;
}

/**
 * Creates an event carrying the fields of a pointer or key.
 */
const createEvent = (type: string, fields: object) =>
  Object.assign(new Event(type, { cancelable: true }), {
    pointerId: 1,
    pointerType: 'mouse',
    button: 0,
    ...fields,
  });

/**
 * Sends a pointer event to the page at a point.
 */
const point = (type: string, clientX: number, clientY: number, buttons = 1) =>
  page.dispatchEvent(createEvent(type, { clientX, clientY, buttons }));

/**
 * Presses on a source that accepts only the destination named "folder".
 */
function press(count = 1, event = createEvent('pointerdown', { clientX: 200, clientY: 60 })) {
  const drop = vi.fn();
  const cancel = startDrag(event as unknown as PointerEvent, {
    source: createElement() as unknown as HTMLElement,
    count,
    accepts: (destination) => destination === 'folder',
    drop,
  });
  return { drop, cancel };
}

/**
 * Puts a destination under the pointer.
 */
function hover(destination: string, disabled = false): FakeElement {
  underPointer = createElement();
  registerDroppable(underPointer as unknown as Element, () => ({ value: destination, disabled }));
  return underPointer;
}

beforeEach(() => {
  reducedMotion = false;
  underPointer = null;
  appended = [];
  page = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: reducedMotion }) });
  vi.stubGlobal('Element', class {});
  vi.stubGlobal('window', page);
  vi.stubGlobal('document', {
    createElement,
    documentElement: createElement(),
    body: { append: (element: FakeElement) => { appended.push(element) } },
    elementFromPoint: () => underPointer,
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('dragging', () => {
  it('leaves a press that barely moves as a click', () => {
    const { drop } = press();
    point('pointermove', 202, 61);
    hover('folder');
    point('pointerup', 202, 61);
    expect(appended).toHaveLength(0);
    expect(drop).not.toHaveBeenCalled();
  });

  it('moves a replica with the pointer and drops on an accepted destination', () => {
    const { drop } = press(3);
    const target = hover('folder');
    point('pointermove', 150, 90);
    const replica = appended[0]!;
    expect(replica.style.transform).toBe('translate(50px, 80px)');
    expect(replica.children[1]!.textContent).toBe('3');
    expect(target.attributes.has('data-drop-over')).toBe(true);

    point('pointerup', 150, 90);
    expect(drop).toHaveBeenCalledExactlyOnceWith('folder');
    expect(target.attributes.has('data-drop-over')).toBe(false);
    expect(replica.animations[0]!.frames).toEqual({ opacity: 0 });
  });

  it('returns to the source, then fades out, when the destination refuses', () => {
    const { drop } = press();
    const target = hover('persona');
    point('pointermove', 150, 90);
    expect(target.attributes.has('data-drop-over')).toBe(false);
    point('pointerup', 150, 90);
    const replica = appended[0]!;
    expect(drop).not.toHaveBeenCalled();
    expect(replica.animations.map(({ frames }) => frames)).toEqual([{ transform: ['translate(50px, 80px)', 'translate(100px, 50px)'] }]);
    replica.animations[0]!.onfinish!();
    expect(replica.animations[1]!.frames).toEqual({ opacity: 0 });
    expect(replica.removed).toBe(false);
    replica.animations[1]!.onfinish!();
    expect(replica.removed).toBe(true);
  });

  it('cancels with Escape or when its source goes away, ignoring the later release', () => {
    for (const stop of [() => page.dispatchEvent(createEvent('keydown', { key: 'Escape' })), null]) {
      const { drop, cancel } = press();
      hover('folder');
      point('pointermove', 150, 90);
      if (stop) {
        stop();
      } else {
        cancel!();
      }
      point('pointerup', 150, 90);
      expect(drop).not.toHaveBeenCalled();
      expect(appended.at(-1)!.animations).toHaveLength(1);
    }
  });

  it('returns to the source when the release went unnoticed', () => {
    const { drop } = press();
    hover('folder');
    point('pointermove', 260, 90);
    point('pointermove', 270, 95, 0);
    expect(appended[0]!.animations).toHaveLength(1);
    expect(underPointer!.attributes.has('data-drop-over')).toBe(false);

    point('pointerup', 270, 95);
    expect(drop).not.toHaveBeenCalled();
  });

  it('leaves alone other buttons, touch, and a press an inner block already follows', () => {
    const inner = createEvent('pointerdown', { clientX: 200, clientY: 60 });
    expect(press(1, inner).cancel).toBeDefined();
    expect(press(1, inner).cancel).toBeUndefined();
    expect(press(1, createEvent('pointerdown', { button: 2 })).cancel).toBeUndefined();
    expect(press(1, createEvent('pointerdown', { ctrlKey: true })).cancel).toBeUndefined();
    expect(press(1, createEvent('pointerdown', { pointerType: 'touch' })).cancel).toBeUndefined();
  });

  it('passes over a place that refuses to one around it that accepts', () => {
    const { drop } = press();
    const outer = hover('folder');
    const inner = hover('folder', true);
    inner.parentElement = outer;
    point('pointermove', 150, 90);
    expect(inner.attributes.has('data-drop-over')).toBe(false);
    expect(outer.attributes.has('data-drop-over')).toBe(true);
    point('pointerup', 150, 90);
    expect(drop).toHaveBeenCalledOnce();
  });

  it('swallows the click produced by the release, and no other', async () => {
    const clicked = vi.fn();
    press();
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    const release = createEvent('click', {});
    page.dispatchEvent(release);
    expect(release.defaultPrevented).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 5));
    page.addEventListener('click', clicked);
    const next = createEvent('click', {});
    page.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
    expect(clicked).toHaveBeenCalledOnce();
  });

  it('removes the replica at once with reduced motion', () => {
    reducedMotion = true;
    press();
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    expect(appended[0]).toMatchObject({ removed: true, animations: [] });
  });
});
