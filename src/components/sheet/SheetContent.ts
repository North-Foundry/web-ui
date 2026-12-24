import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of the panel, which stands against a side of the screen at its full height
 * and slides in from there. On a phone it covers the screen; from `sm` up `size` limits its width.
 *
 * The panel itself never scrolls: its content goes in a `SheetBody`, which does.
 */
export const sheetContentVariants = cva(
  `
    fixed
    inset-y-0
    z-50
    flex
    flex-col
    gap-4

    w-full
    p-6

    bg-popover

    text-popover-foreground

    shadow-float
    duration-200

    data-[state=open]:animate-in
    data-[state=open]:fade-in-0
    data-[state=closed]:animate-out
    data-[state=closed]:fade-out-0
  `,
  {
    variants: {
      side: {
        right: `
          right-0

          sm:border-l

          data-[state=open]:slide-in-from-right-10
          data-[state=closed]:slide-out-to-right-10
        `,
        left: `
          left-0

          sm:border-r

          data-[state=open]:slide-in-from-left-10
          data-[state=closed]:slide-out-to-left-10
        `,
      },
      size: {
        sm: 'sm:max-w-sm',
        default: 'sm:max-w-lg',
        lg: 'sm:max-w-2xl',
      },
    },
    defaultVariants: {
      side: 'right',
      size: 'default',
    },
  },
);

export type SheetContentVariants = VariantProps<typeof sheetContentVariants>;
