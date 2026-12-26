import { cva } from 'class-variance-authority';

/**
 * Returns the row's classes for a kind of tabs: a muted tray that hugs its tabs, at the control
 * height when they fit in a row, a line across the container, or a bare row that overlaps the panel's top edge. Tabs that do
 * not fit go on to another row, so none sticks out past the panel or is hidden.
 */
export const tabsListVariants = cva(
  `
    flex-wrap

    max-w-full

    text-muted-foreground
  `,
  {
    variants: {
      variant: {
        box: `
          inline-flex
          items-center
          justify-start

          w-fit
          p-0.75
          pb-1

          rounded-lg

          bg-muted
        `,
        border: `
          flex
          items-end

          w-full

          border-b
          border-border
        `,
        lift: `
          relative
          flex
          items-end

          w-full
          -mb-px
          px-2
        `,
      },
    },
    defaultVariants: {
      variant: 'box',
    },
  },
);
