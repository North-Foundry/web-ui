import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the legend's classes: a heading for the whole set, or a quieter caption sized like a
 * field label for a short group of choices.
 */
export const fieldLegendVariants = cva(
  `
    mb-3

    font-medium
    text-foreground
  `,
  {
    variants: {
      variant: {
        legend: 'text-base',
        label: 'text-control',
      },
    },
    defaultVariants: {
      variant: 'legend',
    },
  },
);

export type FieldLegendVariants = VariantProps<typeof fieldLegendVariants>;
