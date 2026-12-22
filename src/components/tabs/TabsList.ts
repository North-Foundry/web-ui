import { cva } from 'class-variance-authority';

/**
 * Returns the row's classes for a kind of tabs: a muted tray that hugs its tabs at the control
 * height, a line across the container, or a bare row that overlaps the panel's top edge.
 */
export const tabsListVariants = cva(
  `
    text-muted-foreground
  `,
  {
    variants: {
      variant: {
        box: `
          inline-flex
          items-center
          justify-center

          h-control
          w-fit
          p-0.75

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
