import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns a field's classes for its orientation: the label above the control, beside it, or
 * above it until the surrounding field group is wide enough to put them side by side. A check box
 * or radio beside a label with a description drops one pixel to line up with the label's text.
 */
export const fieldVariants = cva(
  `
    group/field
    flex

    w-full

    data-[invalid=true]:text-destructive
  `,
  {
    variants: {
      orientation: {
        vertical: `
          flex-col
          gap-2

          *:w-full
          [&>.sr-only]:w-auto
        `,
        horizontal: `
          flex-row
          items-center
          gap-3

          *:data-[slot=field-label]:flex-auto
          has-[>[data-slot=field-content]]:items-start
          has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px
        `,
        responsive: `
          flex-col
          gap-2
          @md/field-group:flex-row
          @md/field-group:items-center
          @md/field-group:gap-3

          *:w-full
          [&>.sr-only]:w-auto
          @md/field-group:*:w-auto

          @md/field-group:*:data-[slot=field-label]:flex-auto
          @md/field-group:has-[>[data-slot=field-content]]:items-start
          @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px
        `,
      },
    },
    defaultVariants: {
      orientation: 'vertical',
    },
  },
);

export type FieldVariants = VariantProps<typeof fieldVariants>;
