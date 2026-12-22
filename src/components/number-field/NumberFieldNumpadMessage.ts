/**
 * Classes of the room a numpad's error takes, which opens and closes smoothly. The space next to it
 * is part of the room, so nothing jumps as the error comes and goes.
 */
export const numberFieldNumpadMessageClasses = {
  root: `
    grid
  `,
  clip: 'min-h-0 overflow-hidden',
  moving: `
    transition-[grid-template-rows,opacity]
    duration-200
    ease-out
    motion-reduce:transition-none
  `,
  opened: 'grid-rows-[1fr]',
  closed: 'grid-rows-[0fr] opacity-0',
};

/** Where the error stands: over the keys, or under the number repeated there. */
export type NumberFieldNumpadMessagePlacement = 'over' | 'under';

/** Classes of the space to what the error stands by, less the panel's own gap. */
export const numberFieldNumpadMessagePlacements: Record<
  NumberFieldNumpadMessagePlacement,
  { root: string; content: string }
> = {
  over: { root: '-mb-2', content: 'pb-2' },
  under: { root: '', content: 'pt-3' },
};
