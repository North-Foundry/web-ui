/**
 * The spinner: a busy indicator for work whose length is unknown, drawn at the icon size steps.
 *
 * North Foundry turns Lucide's loader circle, as shadcn-vue does. The Windows Vista theme hides the
 * glyph and paints Windows 7's busy ring on the spinner itself, so the root is a box the glyph
 * fills.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/**
 * The text a spinner is announced with when it has no label of its own.
 */
export const SPINNER_LABEL = 'Loading';

/**
 * Returns the spinner's size classes, the same steps as the icon's: 12, 14, 16 and 20 pixels.
 */
export const spinnerVariants = cva('inline-flex shrink-0', {
  variants: {
    size: {
      xs: 'size-3',
      sm: 'size-3.5',
      md: 'size-4',
      lg: 'size-5',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export type SpinnerVariants = VariantProps<typeof spinnerVariants>;

/**
 * The turning glyph, which fills the spinner and stands still when motion is reduced.
 */
export const spinnerGlyphClasses = `
  pointer-events-none

  size-full

  animate-spin
  motion-reduce:animate-none
`;
