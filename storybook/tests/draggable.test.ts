import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { type DragOptions, startDrag } from '../../src/components/draggable/Draggable';
import { registerDroppable } from '../../src/components/draggable/Droppable';

interface FakeElement {
  attributes: Set<string>;
  animations: {
    frames: Record<string, unknown>;
    timing: KeyframeAnimationOptions;
    onfinish?: () => void;
  }[];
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
 * An area of the viewport.
 */
const area = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height });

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
      element.firstElementChild ??= child;
      element.children.push(child);
    },
    remove: () => {
      element.removed = true;
    },
    querySelectorAll: () => [],
    closest: () => element,
    cloneNode: () => createElement(),
    contains: () => false,
    getAnimations: () => [],
    getBoundingClientRect: () => area(100, 50, 300, 40),
    setPointerCapture: vi.fn(),
    animate: (frames: Record<string, unknown>, timing: KeyframeAnimationOptions) => {
      const animation = { frames, timing };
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
function press(
  count = 1,
  event = createEvent('pointerdown', { clientX: 200, clientY: 60 }),
  softLanding: DragOptions['softLanding'] = false,
  softLeaving: DragOptions['softLeaving'] = false,
) {
  const drop = vi.fn();
  const source = createElement();
  const cancel = startDrag(event as unknown as PointerEvent, {
    source: source as unknown as HTMLElement,
    count,
    accepts: (destination) => destination === 'folder',
    drop,
    softLanding,
    softLeaving,
  });
  return { drop, cancel, source };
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
  page = Object.assign(new EventTarget(), {
    matchMedia: () => ({ matches: reducedMotion }),
    getComputedStyle: () => ({ opacity: '0.5' }),
  });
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

  it('returns to the source, turning solid on the way, when the destination refuses', () => {
    const { drop } = press();
    const target = hover('persona');
    point('pointermove', 150, 90);
    expect(target.attributes.has('data-drop-over')).toBe(false);
    point('pointerup', 150, 90);
    const replica = appended[0]!;
    expect(drop).not.toHaveBeenCalled();
    expect(replica.animations.map(({ frames }) => frames)).toEqual([{ transform: ['translate(50px, 80px)', 'translate(100px, 50px)'] }]);
    expect(replica.children[0]!.animations[0]!.frames).toMatchObject({ opacity: ['0.5', '1'] });
    replica.animations[0]!.onfinish!();
    expect(replica.removed).toBe(true);
  });

  it('lands on the block that the drop brought, which stays hidden until then', async () => {
    const { drop } = press(1, undefined, true);
    const target = hover('folder');
    const [resident, arrival] = [createElement(), createElement()];
    let blocks = [resident];
    target.querySelectorAll = () => blocks;
    target.getBoundingClientRect = () => area(400, 0, 300, 500);
    arrival.getBoundingClientRect = () => area(400, 200, 300, 40);
    drop.mockImplementation(() => { blocks = [resident, arrival] });
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    await nextTick();

    const replica = appended[0]!;
    expect(replica.animations[0]!.frames).toEqual({ transform: ['translate(50px, 80px)', 'translate(400px, 200px)'] });
    expect(replica.attributes.has('data-accepted')).toBe(false);
    expect(arrival.animations[0]!.frames).toEqual({ opacity: [0, 0] });
    expect(resident.animations).toHaveLength(0);
    replica.animations[0]!.onfinish!();
    expect(replica.removed).toBe(true);
  });

  it.each([
    ['fade', { opacity: 0 }, { opacity: [0, 1] }],
    [
      'morph',
      {
        transform: ['translate(250px, 220px)', 'translate(250px, 220px) scale(0.5, 2)'],
        opacity: [1, 0],
      },
      { transform: ['scale(2, 0.5)', 'none'], opacity: [0, 1] },
    ],
    ['none', undefined, undefined],
  ] as const)('gives way to an arrival of another size with %s', async (effect, leaving, entering) => {
    const { drop } = press(1, undefined, { effect, duration: 400 });
    const target = hover('folder');
    const arrival = createElement();
    let blocks: FakeElement[] = [];
    target.querySelectorAll = () => blocks;
    target.getBoundingClientRect = () => area(0, 0, 800, 800);
    arrival.getBoundingClientRect = () => area(325, 200, 150, 80);
    drop.mockImplementation(() => { blocks = [arrival] });
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    await nextTick();

    const replica = appended[0]!;
    expect(arrival.animations.map(({ frames }) => frames)).toEqual([{ opacity: [0, 0] }]);
    replica.animations[0]!.onfinish!();
    expect(replica.animations[1]?.frames).toEqual(leaving);
    expect(replica.animations[1]?.timing.duration).toBe(leaving && 400);
    expect(arrival.animations[1]?.frames).toEqual(entering);
    replica.animations[1]?.onfinish!();
    expect(replica.removed).toBe(true);
  });

  it('lands into the place when no block arrives there', async () => {
    press(1, undefined, true);
    const target = hover('folder');
    target.getBoundingClientRect = () => area(0, 0, 150, 40);
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    await nextTick();

    const replica = appended[0]!;
    expect(replica.animations[0]!.frames).toEqual({
      transform: ['translate(50px, 80px)', 'translate(-75px, 0px) scale(0.5)'],
      opacity: [1, 1, 0],
    });
    replica.animations[0]!.onfinish!();
    expect(replica.removed).toBe(true);
  });

  /**
   * Drops a source with a neighbour below it, which the drop moves up into its place.
   */
  async function dropAway(softLeaving: DragOptions['softLeaving'], stays = false) {
    const { drop, source } = press(1, undefined, false, softLeaving);
    const neighbour = createElement();
    neighbour.getBoundingClientRect = () => area(100, 98, 300, 40);
    source.parentElement = { children: [source, neighbour] };
    drop.mockImplementation(() => {
      if (!stays) {
        source.isConnected = false;
        neighbour.getBoundingClientRect = () => area(100, 50, 300, 40);
      }
    });
    hover('folder');
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    await nextTick();
    return { ghost: appended[1], neighbour };
  }

  it('fades the block from its old place, then closes the gap', async () => {
    const { ghost, neighbour } = await dropAway(true);
    expect(ghost!.style.transform).toBe('translate(100px, 50px)');
    expect(ghost!.animations[0]).toMatchObject({ frames: { opacity: 0 }, timing: { duration: 300 } });
    expect(neighbour.animations[0]).toMatchObject({
      frames: { transform: ['translate(0px, 48px)', 'none'] },
      timing: { delay: 300, fill: 'backwards' },
    });
    ghost!.animations[0]!.onfinish!();
    expect(ghost!.removed).toBe(true);
  });

  it('lets the block leave with an effect of Motion, for as long as asked', async () => {
    const { ghost, neighbour } = await dropAway({ effect: 'dither-end', duration: 20 });
    const copy = ghost!.children[0]!;
    expect(copy.attributes.has('data-motion')).toBe(true);
    expect(copy.style.transitionDuration).toBe('20ms');
    expect(neighbour.animations[0]!.timing.delay).toBe(20);
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(ghost!.removed).toBe(true);
  });

  it('leaves the old place alone when told to, or when the block is still there', async () => {
    for (const [leaving, stays] of [[false, false], [{ effect: 'none' }, false], [true, true]] as const) {
      appended = [];
      const { ghost, neighbour } = await dropAway(leaving, stays);
      expect(ghost).toBeUndefined();
      expect(neighbour.animations).toHaveLength(0);
    }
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

  it('removes the replica at once with reduced motion', async () => {
    reducedMotion = true;
    press();
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    expect(appended[0]).toMatchObject({ removed: true, animations: [] });

    const { drop } = press(1, undefined, true, true);
    hover('folder');
    point('pointermove', 150, 90);
    point('pointerup', 150, 90);
    await nextTick();
    expect(drop).toHaveBeenCalledOnce();
    expect(appended[1]).toMatchObject({ removed: true, animations: [] });
  });
});
