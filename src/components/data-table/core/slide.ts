/**
 * How long a row's details take to slide, in milliseconds: enough to follow, too short to wait for.
 */
const SLIDE_DURATION = 180;

/**
 * Slides an element open to the height of its content, or shut from it, then calls `done`. With
 * reduced motion there is no slide.
 */
export function slide(element: HTMLElement, towards: 'open' | 'shut', done: () => void): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done();
    return;
  }
  const shut = { height: '0px', opacity: 0, overflow: 'hidden' };
  const open = { height: `${element.scrollHeight}px`, opacity: 1, overflow: 'hidden' };
  const animation = element.animate(towards === 'open' ? [shut, open] : [open, shut], {
    duration: SLIDE_DURATION,
    easing: 'ease-out',
    fill: towards === 'shut' ? 'forwards' : 'none',
  });
  animation.onfinish = done;
  animation.oncancel = done;
}
