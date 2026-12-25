/**
 * Checks how a dialog moves to the height of its new content.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type EffectScope, effectScope, ref } from 'vue';

import { useBodyResize } from '../../src/components/dialog/useBodyResize';

let scope: EffectScope;
let height: number;
let reducedMotion: boolean;
let enabled: boolean;
let draw: () => void;
let mutate: () => void;
let cancels: ReturnType<typeof vi.fn>[];
const disconnect = vi.fn();
const body = { scrollHeight: 100, clientHeight: 100, animate: vi.fn() };

/**
 * Report the given height as drawn on screen.
 */
function drawAt(value: number): void {
  height = value;
  draw();
}

/**
 * Change the content so that its natural height becomes the given one.
 */
function changeTo(value: number): void {
  height = value;
  mutate();
}

beforeEach(() => {
  reducedMotion = false;
  enabled = true;
  cancels = [];
  vi.clearAllMocks();
  Object.assign(body, { scrollHeight: 100, clientHeight: 100 });
  body.animate.mockImplementation(() => {
    const cancel = vi.fn();
    cancels.push(cancel);
    return { cancel };
  });
  vi.stubGlobal('window', { matchMedia: () => ({ matches: reducedMotion }) });
  vi.stubGlobal('getComputedStyle', () => ({ height: `${height}px` }));
  vi.stubGlobal('ResizeObserver', class {
    observe = vi.fn();
    disconnect = disconnect;

    /**
     * Keep the callback so each test can draw a frame.
     */
    constructor(callback: () => void) {
      draw = callback;
    }
  });
  vi.stubGlobal('MutationObserver', class {
    observe = vi.fn();
    disconnect = disconnect;

    /**
     * Keep the callback so each test can change the content.
     */
    constructor(callback: () => void) {
      mutate = callback;
    }
  });
  scope = effectScope();
  scope.run(() => useBodyResize(ref(body as unknown as HTMLElement), () => enabled));
});
afterEach(() => {
  scope.stop();
  vi.unstubAllGlobals();
});

describe('useBodyResize', () => {
  it('animates from the drawn height to the new one, but not while opening', () => {
    changeTo(300);
    expect(body.animate).not.toHaveBeenCalled();
    drawAt(400);
    changeTo(250.5);
    expect(body.animate).toHaveBeenCalledWith({ height: ['400px', '250.5px'] }, expect.anything());
    expect(body.animate).toHaveBeenCalledWith({ overflowY: ['hidden', 'hidden'] }, expect.anything());
  });

  it('keeps the scroll bar when the content does not fit', () => {
    body.scrollHeight = 900;
    drawAt(250);
    changeTo(400);
    expect(body.animate).toHaveBeenCalledOnce();
  });

  it('restarts from where it had arrived when the content changes again', () => {
    drawAt(400);
    changeTo(250);
    drawAt(310);
    changeTo(500);
    expect(cancels.slice(0, 2).every((cancel) => cancel.mock.calls.length === 1)).toBe(true);
    expect(body.animate).toHaveBeenCalledWith({ height: ['310px', '500px'] }, expect.anything());
  });

  it('never animates with reduced motion', () => {
    reducedMotion = true;
    drawAt(400);
    changeTo(250);
    expect(body.animate).not.toHaveBeenCalled();
  });

  it('changes at once while turned off, and animates again when turned back on', () => {
    enabled = false;
    drawAt(400);
    changeTo(250);
    expect(body.animate).not.toHaveBeenCalled();
    enabled = true;
    drawAt(250);
    changeTo(400);
    expect(body.animate).toHaveBeenCalledWith({ height: ['250px', '400px'] }, expect.anything());
  });

  it('follows a window resize at once', () => {
    drawAt(400);
    drawAt(250);
    expect(body.animate).not.toHaveBeenCalled();
  });

  it('stops with its component', () => {
    drawAt(400);
    changeTo(250);
    scope.stop();
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(cancels.every((cancel) => cancel.mock.calls.length === 1)).toBe(true);
  });
});
