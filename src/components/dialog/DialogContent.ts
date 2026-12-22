/**
 * Classes of the dialog's close button, the X in the panel's top right corner. Windows XP and Vista
 * turn it into the window's red close button on the title bar.
 */
export const dialogCloseButtonClasses = `
  absolute
  top-4
  right-4

  rounded-xs

  opacity-70

  transition-opacity
  outline-hidden
  hover:opacity-100
  focus-visible:ring-3
  focus-visible:ring-ring/50
  disabled:pointer-events-none

  [&_svg]:size-4
  [&_svg]:shrink-0
`;
