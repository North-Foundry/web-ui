import type { ToastClasses } from 'vue-sonner';

/**
 * Classes of each part of a toast. vue-sonner's own stylesheet sits in the `components` layer, so
 * these utilities win over its look while its stacking, swiping and motion stay. The toast is a
 * raised panel like a menu: the popover surface, a hairline rule and the theme's float shadow,
 * with the icon on the title's first line, the buttons on the right and the close button inside
 * the top right corner rather than astride it.
 */
export const toastClasses: ToastClasses = {
  toast: `
    items-start
    gap-3

    p-4
    has-[[data-close-button]]:pr-10

    rounded-md
    border
    border-rule

    bg-popover

    text-sm
    text-popover-foreground

    shadow-float
  `,
  icon: `
    mt-0.5

    text-muted-foreground
  `,
  content: `
    gap-0.5
  `,
  title: `
    font-medium
    leading-5
  `,
  description: `
    leading-5
    text-muted-foreground
  `,
  actionButton: `
    h-7
    self-center
    px-2.5

    rounded-md

    bg-primary

    text-xs
    font-medium
    text-primary-foreground

    hover:bg-primary/90
    focus-visible:ring-[3px]
    focus-visible:ring-ring/50
  `,
  cancelButton: `
    h-7
    self-center
    px-2.5

    rounded-md

    bg-muted

    text-xs
    font-medium
    text-muted-foreground

    hover:text-foreground
    focus-visible:ring-[3px]
    focus-visible:ring-ring/50
  `,
  closeButton: `
    top-3
    right-3
    bottom-auto
    left-auto
    transform-none

    size-5

    rounded-sm
    border-0

    bg-transparent

    text-muted-foreground

    hover:bg-muted
    hover:text-foreground
    focus-visible:ring-[3px]
    focus-visible:ring-ring/50
  `,
};
