import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the dialog's own classes on top of the surface it shares with the alert dialog: its width
 * and its height. `sm` is as wide as an alert dialog, so every confirmation has the same width.
 *
 * With a `DialogBody` the panel is never taller than a comfortable window, nor than the screen, and
 * the body scrolls. `fullHeight` makes it as tall as the screen whatever it holds, less a margin
 * that grows with the screen's width.
 */
export const dialogContentVariants = cva(
  `
    has-data-[slot=dialog-body]:flex
    has-data-[slot=dialog-body]:flex-col
  `,
  {
    variants: {
      size: {
        sm: 'sm:max-w-lg',
        default: 'sm:max-w-[min(100%-2rem,40rem)]',
        lg: 'sm:max-w-[min(100%-2rem,50rem)]',
        xl: 'sm:max-w-[min(100%-2rem,71.25rem)]',
      },
      fullHeight: {
        true: `
          flex
          flex-col

          h-[calc(100dvh-clamp(2rem,8vw,6rem))]
        `,
        false: 'has-data-[slot=dialog-body]:max-h-[min(100dvh-2rem,40rem)]',
      },
    },
    defaultVariants: {
      size: 'default',
      fullHeight: false,
    },
  },
);

export type DialogContentVariants = VariantProps<typeof dialogContentVariants>;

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
