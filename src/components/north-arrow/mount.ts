/**
 * Canvas mount for the North Foundry mark.
 *
 * The drawing comes from the logo lab (`engine`, `glyphs`, and the focused modules in `effects/`).
 * This module wires that engine to a host canvas, like the website's `stage.ts`, and keeps it in
 * step with a small set of options.
 *
 * @packageDocumentation
 */

import { type Effect, ascent } from './effects';
import { type Ground, LEVELS, Surface, type Tones, rasterize } from './engine';
import { northArrow } from './glyphs';

/**
 * Air around the mark, as a fraction of the frame side. The lab's `logo-only` proposal uses the
 * same padding, which is what keeps the mark at the proportions of the site avatar.
 */
const PAD = 0.2;

/**
 * Smallest grid the mark is rasterised on; below this the glyph stops reading.
 */
const MIN_GRID = 8;

/**
 * Theme class and `color-scheme` of each ground; see `styles/themes/north-foundry.css`.
 */
const SCHEMES: Record<Ground, { className: string; colorScheme: string }> = {
  dark: { className: 'dark', colorScheme: 'dark' },
  light: { className: 'paper', colorScheme: 'light' },
};

/**
 * Reads the theme's `--tone-ink-*` and `--tone-signal-*` ramps for `ground`, as they resolve where
 * the canvas sits, so overrides of those tokens around the mark apply. When the surrounding scheme
 * is not the ground's, a hidden probe carries the ground's scheme class instead, so a light mark
 * on a dark page still gets the paper tones. Returns `undefined` when any tone is missing or is not
 * an opaque colour, and the surface then keeps its built-in tones.
 */
function readThemeTones(canvas: HTMLCanvasElement, ground: Ground): Tones | undefined {
  const host = canvas.parentElement;
  const parser = document.createElement('canvas').getContext('2d');
  if (!host || !parser) {
    return undefined;
  }
  const scheme = SCHEMES[ground];
  const probe = document.createElement('span');
  if (getComputedStyle(host).colorScheme !== scheme.colorScheme) {
    probe.className = scheme.className;
  }
  probe.hidden = true;
  host.append(probe);
  const style = getComputedStyle(probe);
  const ramp = (name: string): string[] | undefined => {
    const tones: string[] = [];
    for (let step = 1; step <= LEVELS; step++) {
      const value = style.getPropertyValue(`--tone-${name}-${step}`).trim();
      if (!value) {
        return undefined;
      }
      /**
       * The canvas normalises any CSS colour to `#rrggbb`, or to `rgba(…)` when it is translucent.
       * An invalid value leaves the transparent sentinel in place, which is rejected below.
       */
      parser.fillStyle = 'transparent';
      parser.fillStyle = value;
      const tone = String(parser.fillStyle);
      if (!/^#[0-9a-f]{6}$/i.test(tone)) {
        return undefined;
      }
      tones.push(tone);
    }
    return tones;
  };
  const ink = ramp('ink');
  const signal = ramp('signal');
  probe.remove();
  return ink && signal ? [ink, signal] : undefined;
}

/**
 * Options accepted by {@link mountNorthArrow} and by the `NorthArrow` Vue component.
 *
 * Every option is optional: omitted values fall back to the defaults, which are the framing used
 * for the site avatar.
 */
export interface NorthArrowOptions {
  /**
   * Side of the square frame, in CSS pixels. Defaults to `96`.
   */
  size?: number;
  /**
   * Size of one dither cell in CSS pixels. Smaller values keep more detail but cost more cells.
   * Defaults to `2`. The grid is rebuilt from `size / cell`, so the lattice always lines up.
   */
  cell?: number;
  /**
   * Palette to dither against. `dark` (the default) is the site ground; `light` is for pale pages.
   * The tones come from the theme's `--tone-*` tokens in the matching scheme (`.dark` or `.paper`),
   * read at mount and again whenever the page's theme changes; without the theme stylesheet the
   * built-in North Foundry tones are used.
   */
  ground?: Ground;
  /**
   * Paints the whole mark in the foundry blue instead of ink and blue. Defaults to `false`.
   */
  mono?: boolean;
  /**
   * Lets the grains rise off the tip. Defaults to `false`, which draws the rest frame as a still.
   * Animation never starts when the visitor asks for reduced motion.
   */
  animated?: boolean;
}

/**
 * Handle returned by {@link mountNorthArrow}.
 */
export interface NorthArrowHandle {
  /**
   * Merges new options and repaints. A change of `ground` or `mono` only swaps the colours and
   * keeps a running animation where it is; any other change rebuilds the mount from scratch.
   *
   * @param options - Options to override; anything omitted keeps its current value.
   */
  update(options?: NorthArrowOptions): void;
  /**
   * Stops the animation loop, stops following theme changes and drops the effect. The canvas
   * keeps its last frame.
   */
  destroy(): void;
}

/**
 * Defaults for every option, shared by the mount and the Vue component so the two cannot drift.
 *
 * These are the framing of the site avatar: a 96px square on the dark ground, still, with a 2px
 * grain.
 */
export const NORTH_ARROW_DEFAULTS: Required<NorthArrowOptions> = Object.freeze({
  size: 96,
  cell: 2,
  ground: 'dark',
  mono: false,
  animated: false,
});

/**
 * Grid side in cells for a frame of `size` CSS pixels and a grain of `cell` pixels. Floored so a
 * tiny frame stays readable, and guarded against a zero grain.
 */
export function gridSide(size: number, cell: number): number {
  return Math.max(MIN_GRID, Math.round(size / Math.max(1, cell)));
}

/**
 * Fills omitted options, and keys explicitly set to `undefined`, with the defaults.
 */
function resolveOptions(options: NorthArrowOptions): Required<NorthArrowOptions> {
  return {
    size: options.size ?? NORTH_ARROW_DEFAULTS.size,
    cell: options.cell ?? NORTH_ARROW_DEFAULTS.cell,
    ground: options.ground ?? NORTH_ARROW_DEFAULTS.ground,
    mono: options.mono ?? NORTH_ARROW_DEFAULTS.mono,
    animated: options.animated ?? NORTH_ARROW_DEFAULTS.animated,
  };
}

/**
 * Merges a partial update into resolved options; `undefined` keeps the current value.
 */
function mergeOptions(
  current: Required<NorthArrowOptions>,
  next: NorthArrowOptions,
): Required<NorthArrowOptions> {
  return {
    size: next.size ?? current.size,
    cell: next.cell ?? current.cell,
    ground: next.ground ?? current.ground,
    mono: next.mono ?? current.mono,
    animated: next.animated ?? current.animated,
  };
}

/**
 * Mounts the north arrow on a canvas and returns a handle that drives it.
 *
 * The canvas is sized in dither cells (its `width`/`height` attributes) and scaled up through CSS
 * with `image-rendering: pixelated`, so the grain stays square at any display size.
 *
 * @param canvas - Canvas to draw into. The mount resizes and restyles it.
 * @param initial - Options to start from; see {@link NorthArrowOptions}.
 * @returns A handle to update or destroy the mount.
 *
 * @example
 * ```ts
 * const mark = mountNorthArrow(document.querySelector('canvas')!, { size: 96 });
 * mark.update({ ground: 'light' });
 * mark.destroy();
 * ```
 */
export function mountNorthArrow(
  canvas: HTMLCanvasElement,
  initial: NorthArrowOptions = {},
): NorthArrowHandle {
  let options = resolveOptions(initial);
  let surface: Surface | null = null;
  let effect: Effect | null = null;
  let animation = 0;

  /**
   * Cancels a pending animation frame, if any.
   */
  const stopAnimation = (): void => {
    if (animation) {
      cancelAnimationFrame(animation);
    }
    animation = 0;
  };

  /**
   * Sizes the canvas for a grid of `grid` cells: the attributes hold the grid, the CSS size holds
   * the display size, and pixelated scaling keeps the grain crisp between the two.
   */
  const sizeCanvas = (grid: number): void => {
    const pixels = grid * options.cell;
    canvas.width = grid;
    canvas.height = grid;
    canvas.style.width = `${pixels}px`;
    canvas.style.height = `${pixels}px`;
    canvas.style.imageRendering = 'pixelated';
    canvas.style.display = 'block';
  };

  /**
   * Draws the rest frame, which is a complete, legible mark.
   */
  const paintStill = (): void => {
    effect?.frame(ascent.rest, 0);
  };

  /**
   * Drives the effect from the wall clock until {@link stopAnimation} runs.
   */
  const startAnimation = (): void => {
    let previous = performance.now();
    const start = previous;
    const tick = (now: number): void => {
      effect?.frame((now - start) / 1000, (now - previous) / 1000);
      previous = now;
      animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
  };

  /**
   * Swaps the palette on the live surface. The surface looks colours up as it plots, so a running
   * animation picks them up on its next frame without restarting; a still is repainted at once.
   */
  const recolour = (): void => {
    surface?.setPalette(options.ground, options.mono, readThemeTones(canvas, options.ground));
    if (!animation) {
      paintStill();
    }
  };

  /**
   * Rebuilds the surface, mask and effect for the current options, then paints once.
   */
  const mount = (): void => {
    stopAnimation();

    const grid = gridSide(options.size, options.cell);
    sizeCanvas(grid);

    surface = new Surface(canvas, grid, grid);
    surface.setPalette(options.ground, options.mono, readThemeTones(canvas, options.ground));
    effect = ascent.create(surface, rasterize(northArrow, grid, grid, Math.round(grid * PAD)));

    paintStill();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (options.animated && !reducedMotion.matches) {
      startAnimation();
    }
  };

  /**
   * Themes switch by changing the class or `data-theme` of `<html>` or `<body>`, or by following
   * the system's light or dark setting. Any of these can remap the `--tone-*` tokens, so each one
   * recolours the mark in place instead of waiting for the next mount.
   */
  const themeObserver = new MutationObserver(recolour);
  for (const root of [document.documentElement, document.body]) {
    themeObserver.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  }
  const systemScheme = window.matchMedia('(prefers-color-scheme: dark)');
  systemScheme.addEventListener('change', recolour);

  mount();

  return {
    update(next = {}) {
      const previous = options;
      options = mergeOptions(options, next);
      /**
       * Ground and mono only change colours, so they keep the running animation; anything that
       * changes the grid or the motion rebuilds the mount.
       */
      const rebuild =
        options.size !== previous.size ||
        options.cell !== previous.cell ||
        options.animated !== previous.animated;
      if (rebuild) {
        mount();
      } else {
        recolour();
      }
    },
    destroy() {
      stopAnimation();
      themeObserver.disconnect();
      systemScheme.removeEventListener('change', recolour);
      effect = null;
    },
  };
}
