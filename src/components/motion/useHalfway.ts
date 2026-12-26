import { onBeforeUpdate } from 'vue';

/** Everything the effects move. */
const MOVING_PROPERTIES = ['translate', 'scale', 'opacity', 'transform', '--motion-sweep'];

/** How far an element had gone, and by which effect. */
interface Halfway {
  effect: string | null;
  values: [property: string, value: string][];
}

/**
 * Lets an element that comes back before it has gone start from where it had arrived. Vue drops the
 * one that was leaving and puts a new one in its place, which would otherwise start from outside.
 */
export function useHalfway(): {
  leave: (element: Element | null) => void;
  resume: (element: Element, effect: string) => void;
  release: (element: Element) => void;
} {
  let leaving: Element | null = null;
  let halfway: Halfway | null = null;

  // The last moment when the element that leaves is still in the page.
  onBeforeUpdate(() => {
    halfway = null;
    if (leaving?.isConnected) {
      const style = getComputedStyle(leaving);
      halfway = {
        effect: leaving.getAttribute('data-motion'),
        values: MOVING_PROPERTIES.map((name) => [name, style.getPropertyValue(name)]),
      };
    }
  });

  /**
   * Notes the element that is leaving, or that none is.
   */
  function leave(element: Element | null): void {
    leaving = element;
  }

  /**
   * Puts an element that enters where the one that was leaving by the same way had arrived.
   */
  function resume(element: Element, effect: string): void {
    if (halfway?.effect === effect) {
      for (const [name, value] of halfway.values) {
        (element as HTMLElement).style.setProperty(name, value);
      }
    }
  }

  /**
   * Lets the element go to its place, in the frame where Vue starts its transition.
   */
  function release(element: Element): void {
    if (halfway) {
      halfway = null;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          for (const name of MOVING_PROPERTIES) {
            (element as HTMLElement).style.removeProperty(name);
          }
        });
      });
    }
  }

  return { leave, resume, release };
}
