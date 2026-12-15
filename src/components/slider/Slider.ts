/**
 * The shadcn-vue slider's root: a full-width horizontal row, or a full-height column when vertical.
 */
export const sliderClasses = `
  relative
  flex
  items-center
  touch-none
  select-none

  w-full

  data-disabled:opacity-50
  data-[orientation=vertical]:h-full
  data-[orientation=vertical]:min-h-44
  data-[orientation=vertical]:w-auto
  data-[orientation=vertical]:flex-col
`;

/**
 * The rail the thumbs travel along, in the field-edge colour the switch's track uses, so it reads
 * on either ground.
 */
export const sliderTrackClasses = `
  relative
  grow
  overflow-hidden

  data-[orientation=horizontal]:h-1.5
  data-[orientation=horizontal]:w-full
  data-[orientation=vertical]:h-full
  data-[orientation=vertical]:w-1.5

  rounded-full

  bg-input
`;

/**
 * The filled part of the rail, from the start to the thumb or between two thumbs.
 */
export const sliderRangeClasses = `
  absolute

  data-[orientation=horizontal]:h-full
  data-[orientation=vertical]:w-full

  bg-primary
`;

/**
 * A draggable thumb: a round knob on the page ground with the theme's focus ring.
 */
export const sliderThumbClasses = `
  block
  shrink-0

  size-4

  rounded-full
  border
  border-primary

  bg-background

  shadow-sm
  ring-ring/50
  transition-[color,box-shadow]

  hover:ring-4
  focus-visible:ring-4
  focus-visible:outline-hidden
  disabled:pointer-events-none
  disabled:opacity-50
`;
