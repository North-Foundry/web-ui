import { cva } from 'class-variance-authority';

/**
 * Returns a panel's classes for a kind of tabs: it fills the space below the list, and folder tabs
 * give it a frame to stand on, with its content kept off the edge. Without a kind the theme draws the
 * panel: one that frames it sets `--tabs-panel-padding`, and the others leave it without padding.
 */
export const tabsContentVariants = cva('flex-1 outline-none', {
  variants: {
    variant: {
      // Not a kind to ask for: it stands for no `variant`, when the theme draws its own.
      theme: 'p-(--tabs-panel-padding)',
      box: '',
      border: '',
      lift: `
        p-(--tabs-panel-padding,--spacing(3))

        rounded-lg
        border
        border-border

        bg-card
        text-card-foreground
      `,
    },
  },
  defaultVariants: {
    variant: 'theme',
  },
});
