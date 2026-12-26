import { createContext } from 'reka-ui';
import type { Ref } from 'vue';

import type { MotionEffect } from '../motion/Motion';

/**
 * How one view gives way to another.
 *
 * - `slide`: both move sideways, side by side.
 * - `depth`: it goes into the next view and comes back out of it.
 * - `cube`: the views are faces of a cube that turns.
 * - `dither`: the current view dissolves into pixels and leaves the next one in their place.
 * - `tube`: the current view shuts to a bright line, as the picture of an old television, and the
 *   next one opens from it.
 */
export type ViewStackAnimation = 'slide' | 'depth' | 'cube' | 'dither' | 'tube';

/** Whether the next view is after the current one or before it. */
export type ViewDirection = 'forward' | 'back';

/**
 * The effects of the view that enters and of the one that leaves.
 */
export const viewStackEffects: Record<
  ViewStackAnimation,
  Record<ViewDirection, { enter: MotionEffect; leave: MotionEffect }>
> = {
  slide: {
    forward: { enter: 'slide-end', leave: 'slide-start' },
    back: { enter: 'slide-start', leave: 'slide-end' },
  },
  depth: {
    forward: { enter: 'far', leave: 'near' },
    back: { enter: 'near', leave: 'far' },
  },
  cube: {
    forward: { enter: 'turn-end', leave: 'turn-start' },
    back: { enter: 'turn-start', leave: 'turn-end' },
  },
  dither: {
    forward: { enter: 'dither-end', leave: 'dither-start' },
    back: { enter: 'dither-start', leave: 'dither-end' },
  },
  tube: {
    forward: { enter: 'tube-far', leave: 'tube-near' },
    back: { enter: 'tube-near', leave: 'tube-far' },
  },
};

/** What the stack shares with its views. */
interface ViewStackContext {
  /** The value of the view on screen. */
  view: Readonly<Ref<string>>;
  effects: Readonly<Ref<{ enter: MotionEffect; leave: MotionEffect }>>;
  /** Adds a view after the others; returns how to take it away. */
  register: (value: string, element: () => HTMLElement | null) => () => void;
  /** Notes a view that starts or stops moving. */
  setMoving: (element: Element, moving: boolean) => void;
}

export const [injectViewStack, provideViewStack] = createContext<ViewStackContext>('ViewStack');

/**
 * Classes of the stack. Its views share one cell, as tall as the taller while they change. It clips
 * only while they move, so the focus ring of a field at its edge stays whole.
 *
 * A gap keeps two views apart as they slide or turn. In a padded box, such as a card, give the stack
 * that padding with a margin that takes it back, `-mx-4 px-4`: the views then pass under the edge of
 * the box instead of being cut where its content ends.
 */
export const viewStackClasses = `
  grid
  grid-cols-1
  items-start

  [--motion-gap:--spacing(6)]

  data-moving:overflow-clip
`;
