/**
 * Classes of the element that holds the select and its arrow, as wide as the longest option.
 */
export const nativeSelectWrapperClasses = `
  relative

  w-fit
  min-w-0
`;

/**
 * Classes of the select itself, matched to the select trigger's border, surface, radius and focus.
 */
export const nativeSelectClasses = `
  peer
  block
  appearance-none

  w-full
  min-w-0
  ps-3
  pe-9

  rounded-md
  border
  border-input

  bg-transparent

  text-control-touch
  text-ellipsis
  text-foreground
  md:text-control

  shadow-xs
  transition-[color,box-shadow]
  outline-none

  data-[size=default]:h-control
  data-[size=sm]:h-control-sm
  focus-visible:border-ring
  focus-visible:ring-3
  focus-visible:ring-ring/50
  disabled:cursor-not-allowed
  disabled:opacity-50
  aria-invalid:border-destructive
  aria-invalid:ring-destructive/20

  dark:bg-input/30
  dark:hover:bg-input/50
  dark:aria-invalid:ring-destructive/40
`;

/**
 * Classes of the arrow over the select's end, which lets every click through to the select.
 */
export const nativeSelectIconClasses = `
  pointer-events-none
  absolute
  inset-y-0
  end-3

  my-auto
  size-4

  text-muted-foreground

  opacity-50

  peer-disabled:opacity-25
`;
