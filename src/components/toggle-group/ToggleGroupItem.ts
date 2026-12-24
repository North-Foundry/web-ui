import { cva } from 'class-variance-authority';

import { buttonVariants } from '../button/Button';

/**
 * Returns an item's classes for a size: an outline button filled while chosen, with the accent or, on
 * the dark scheme, where that is too close to the button's own face, with the field edge's tone.
 */
export const toggleGroupItemVariants = cva(
  `
    data-[state=on]:bg-accent
    data-[state=on]:text-accent-foreground

    dark:data-[state=on]:bg-input
    dark:data-[state=on]:hover:bg-input
  `,
  {
    variants: {
      size: {
        default: buttonVariants({ variant: 'outline', size: 'default' }),
        xs: buttonVariants({ variant: 'outline', size: 'xs' }),
        sm: buttonVariants({ variant: 'outline', size: 'sm' }),
        lg: buttonVariants({ variant: 'outline', size: 'lg' }),
        icon: buttonVariants({ variant: 'outline', size: 'icon' }),
        'icon-xs': buttonVariants({ variant: 'outline', size: 'icon-xs' }),
        'icon-sm': buttonVariants({ variant: 'outline', size: 'icon-sm' }),
        'icon-lg': buttonVariants({ variant: 'outline', size: 'icon-lg' }),
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);
