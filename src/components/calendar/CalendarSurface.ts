import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of the surface panel: a popover beside its entry, a centred dialog or a
 * bottom sheet.
 */
export const calendarSurfaceVariants = cva(
  `
    overflow-auto

    border
    border-rule

    bg-popover

    text-popover-foreground

    shadow-float
    outline-none

    data-[state=open]:animate-in
    data-[state=open]:fade-in-0
    data-[state=closed]:animate-out
    data-[state=closed]:fade-out-0
    motion-reduce:animate-none
  `,
  {
    variants: {
      container: {
        popover: `
          z-50

          w-[min(--spacing(100),calc(100vw-(--spacing(6))))]
          max-h-(--reka-popover-content-available-height)
          px-4.5
          pt-4
          pb-4.5

          rounded-lg

          data-[state=open]:zoom-in-95
          data-[side=bottom]:slide-in-from-top-2
          data-[side=left]:slide-in-from-right-2
          data-[side=right]:slide-in-from-left-2
          data-[side=top]:slide-in-from-bottom-2
        `,
        dialog: `
          fixed
          top-1/2
          left-1/2
          z-50

          w-[min(--spacing(125),calc(100%-(--spacing(8))))]
          max-h-[calc(100dvh-(--spacing(8)))]
          p-5.5
          -translate-1/2

          rounded-lg

          data-[state=open]:zoom-in-95
        `,
        sheet: `
          fixed
          inset-x-0
          bottom-0
          z-50

          max-h-[88dvh]
          px-4.5
          pt-4.5
          pb-[calc(--spacing(4.5)+env(safe-area-inset-bottom))]

          rounded-t-xl
          border-x-0
          border-b-0

          data-[state=open]:slide-in-from-bottom-4
        `,
      },
    },
  },
);

export type CalendarSurfaceVariants = VariantProps<typeof calendarSurfaceVariants>;

/**
 * Classes of the backdrop behind the dialog and the sheet.
 */
export const calendarSurfaceOverlayClasses = `
  fixed
  inset-0
  z-50

  bg-scrim

  data-[state=open]:animate-in
  data-[state=open]:fade-in-0
  data-[state=closed]:animate-out
  data-[state=closed]:fade-out-0
`;
