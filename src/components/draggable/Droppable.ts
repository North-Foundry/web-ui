/**
 * Classes of a place to drop on. The ring shows only while something it can receive is over it, and
 * the place rises meanwhile, so a filled neighbour close by cannot cover the ring.
 */
export const droppableClasses = `
  data-drop-over:z-10
  data-drop-over:rounded

  data-drop-over:ring-2
  data-drop-over:ring-primary
`;

/**
 * Marks the element of every place to drop on, so it is found from any of its children.
 */
const DROPPABLE_ATTRIBUTE = 'data-droppable';

/**
 * Marks the place under the pointer while it can receive what is dragged.
 */
const OVER_ATTRIBUTE = 'data-drop-over';

/**
 * What a place says about itself, read again at every move of the pointer.
 */
export interface DropDestination {
  value: unknown;
  disabled: boolean;
}

/**
 * A place that can receive what is dragged, with the element that stands for it.
 */
export interface DropTarget {
  element: Element;
  value: unknown;
}

const destinations = new WeakMap<Element, () => DropDestination>();

/**
 * Makes an element a place to drop on.
 */
export function registerDroppable(element: Element, destination: () => DropDestination): void {
  destinations.set(element, destination);
  element.setAttribute(DROPPABLE_ATTRIBUTE, '');
}

/**
 * Finds the innermost place at a point of the viewport that accepts what is dragged. One that does
 * not leaves the choice to those around it.
 */
export function findDropTarget(
  x: number,
  y: number,
  accepts: (value: unknown) => boolean,
): DropTarget | null {
  const selector = `[${DROPPABLE_ATTRIBUTE}]`;
  let element = document.elementFromPoint(x, y)?.closest(selector);

  while (element) {
    const destination = destinations.get(element)?.();
    if (destination && !destination.disabled && accepts(destination.value)) {
      return { element, value: destination.value };
    }
    element = element.parentElement?.closest(selector);
  }

  return null;
}

/**
 * Shows or removes the ring of a place.
 */
export function markDropTarget(element: Element, over: boolean): void {
  element.toggleAttribute(OVER_ATTRIBUTE, over);
}
