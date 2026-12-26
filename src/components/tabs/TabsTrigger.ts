import { cva } from 'class-variance-authority';

/**
 * Returns a tab's classes for its kind. In a tray it is flat, and lifted onto the background with a
 * soft shadow when active; on a line it is a label underlined when active; as a folder tab it is
 * framed when active and open at its foot, so it joins the panel.
 */
export const tabsTriggerVariants = cva(
  `
    inline-flex
    items-center
    justify-center
    gap-1.5

    text-control
    font-medium
    whitespace-nowrap

    focus-visible:ring-[3px]
    focus-visible:ring-ring/50
    focus-visible:outline-1
    focus-visible:outline-ring

    disabled:pointer-events-none
    disabled:opacity-50

    [&_svg]:pointer-events-none
    [&_svg]:shrink-0
    [&_svg:not([class*='size-'])]:size-4
  `,
  {
    variants: {
      variant: {
        box: `
          flex-1

          h-[calc(var(--control-size)-7px)]
          px-2
          py-1

          rounded
          border
          border-transparent

          text-foreground
          dark:text-muted-foreground

          transition-[color,box-shadow]

          focus-visible:border-ring

          data-[state=active]:bg-background
          data-[state=active]:shadow-sm
          dark:data-[state=active]:border-input
          dark:data-[state=active]:bg-input/30
          dark:data-[state=active]:text-foreground
        `,
        border: `
          -mb-px
          px-3
          py-1.5

          border-b-2
          border-transparent

          transition-[color,border-color]

          hover:text-foreground
          data-[state=active]:border-primary
          data-[state=active]:text-foreground
        `,
        lift: `
          relative

          px-3
          py-1.5

          rounded-t-lg
          border
          border-transparent

          hover:text-foreground
          focus-visible:z-10
          data-[state=active]:border-border
          data-[state=active]:border-b-card
          data-[state=active]:bg-card
          data-[state=active]:text-card-foreground
        `,
      },
    },
    defaultVariants: {
      variant: 'box',
    },
  },
);
