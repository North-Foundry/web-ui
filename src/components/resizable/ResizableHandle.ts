/**
 * The line between two panels: a hairline in the border colour, with a wider invisible strip over it
 * to catch the pointer. Its orientation is the group's, so `vertical` is a line across.
 */
export const resizableHandleClasses = `
  group/resizable-handle
  relative
  flex
  items-center
  justify-center
  shrink-0

  w-px
  data-[orientation=vertical]:h-px
  data-[orientation=vertical]:w-full

  bg-border

  outline-none

  focus-visible:z-10
  focus-visible:ring-2
  focus-visible:ring-ring

  after:absolute
  after:inset-y-0
  after:left-1/2
  after:w-1
  after:-translate-x-1/2
  data-[orientation=vertical]:after:inset-x-0
  data-[orientation=vertical]:after:inset-y-auto
  data-[orientation=vertical]:after:top-1/2
  data-[orientation=vertical]:after:h-1
  data-[orientation=vertical]:after:w-full
  data-[orientation=vertical]:after:translate-x-0
  data-[orientation=vertical]:after:-translate-y-1/2
`;

/**
 * The grip drawn in the middle of the line, turned on its side between stacked panels. It takes the
 * page's colours rather than shadcn-vue's border colour, on which some themes would hide the icon.
 */
export const resizableGripClasses = `
  z-10
  flex
  items-center
  justify-center
  shrink-0

  h-5
  w-3.5

  rounded-xs
  border

  bg-background

  text-foreground

  group-data-[orientation=vertical]/resizable-handle:rotate-90
`;
