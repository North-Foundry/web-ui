import { type Ref, onScopeDispose, watch } from 'vue';

/**
 * How long the dialog takes to reach its new height, in milliseconds.
 */
const RESIZE_DURATION = 200;

/**
 * Lets a dialog grow and shrink smoothly when the content of its body changes, as when switching
 * tabs. The body's height is what moves, so the footer and the centred panel follow it.
 *
 * Resizing the window is followed at once, and so is everything while `enabled` says no or with
 * reduced motion: the rule in `elements.css` does not reach animations started from a script.
 */
export function useBodyResize(
  body: Readonly<Ref<HTMLElement | null>>,
  enabled: () => boolean,
): void {
  let animations: Animation[] = [];

  /**
   * Returns the body to its natural height.
   */
  function cancelAnimations(): void {
    for (const animation of animations) {
      animation.cancel();
    }
    animations = [];
  }

  /**
   * Watches one body and returns how to stop.
   */
  function follow(element: HTMLElement): () => void {
    /**
     * The height last drawn on screen, also halfway through an animation.
     */
    let drawn: number | null = null;

    /**
     * Reads the laid out height, which the dialog's opening zoom does not affect.
     */
    const measure = (): number => Number.parseFloat(getComputedStyle(element).height);

    /**
     * Moves from the height on screen to the one of the new content. Mutations are reported before
     * the next frame is drawn, so the new height never shows before the animation starts. A change
     * during an animation starts another one from where it had arrived.
     */
    const resize = (): void => {
      cancelAnimations();
      const height = measure();
      if (!enabled() || drawn === null || Math.abs(height - drawn) <= 1) {
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const timing = { duration: RESIZE_DURATION, easing: 'ease-out' };
      const fits = element.scrollHeight <= element.clientHeight;
      animations = [element.animate({ height: [`${drawn}px`, `${height}px`] }, timing)];
      // Content that fits at the end must not flash a scroll bar on the way.
      if (fits) {
        animations.push(element.animate({ overflowY: ['hidden', 'hidden'] }, timing));
      }
    };

    const frames = new ResizeObserver(() => {
      drawn = measure();
    });
    frames.observe(element);
    const changes = new MutationObserver(resize);
    changes.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-state', 'hidden'],
    });

    return () => {
      frames.disconnect();
      changes.disconnect();
      cancelAnimations();
    };
  }

  let stop: (() => void) | undefined;
  watch(
    body,
    (element) => {
      stop?.();
      stop = element ? follow(element) : undefined;
    },
    { flush: 'post', immediate: true },
  );
  onScopeDispose(() => stop?.());
}
