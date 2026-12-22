import { cva } from 'class-variance-authority';

/**
 * Returns a panel's classes for a kind of tabs: it fills the space below the list, and folder tabs
 * give it a frame to stand on.
 */
export const tabsContentVariants = cva('flex-1 outline-none', {
  variants: {
    variant: {
      box: '',
      border: '',
      lift: `
        rounded-lg
        border
        border-border

        bg-card
        text-card-foreground
      `,
    },
  },
  defaultVariants: {
    variant: 'box',
  },
});
