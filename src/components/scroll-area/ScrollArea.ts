/**
 * The shadcn-vue scroll area's root: positions the scroll bars over the viewport's edges.
 */
export const scrollAreaClasses = 'relative';

/**
 * The viewport: the scrolling region, rounded like its root and ringed while focused from the
 * keyboard. The browser's own scroll bars stay hidden; a retro theme shows them again instead of
 * the drawn ones.
 */
export const scrollAreaViewportClasses = `
  size-full

  rounded-[inherit]

  transition-[color,box-shadow]
  outline-none

  focus-visible:ring-3
  focus-visible:ring-ring/50
  focus-visible:outline-1
`;

/**
 * A drawn scroll bar: a thin rail along the viewport's edge, kept clear of it by a transparent
 * border, that never takes touches or selection away from the content.
 */
export const scrollBarClasses = `
  flex
  touch-none
  select-none

  p-px

  transition-colors
`;

/**
 * The rail's size and border for each orientation.
 */
export const scrollBarOrientationClasses = {
  vertical: `
    h-full
    w-2.5

    border-l
    border-l-transparent
  `,
  horizontal: `
    flex-col

    h-2.5

    border-t
    border-t-transparent
  `,
} as const;

/**
 * Which way a scroll bar runs.
 */
export type ScrollBarOrientation = keyof typeof scrollBarOrientationClasses;

/**
 * The thumb: a pill in the border colour that fills the rail's width.
 */
export const scrollAreaThumbClasses = `
  relative
  flex-1

  rounded-full

  bg-border
`;
