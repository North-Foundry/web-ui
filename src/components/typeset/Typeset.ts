import { cva, type VariantProps } from 'class-variance-authority'

/**
 * Classes of a text. The rules are in `src/styles/typeset.css`, because they style elements that
 * have no class of their own; `compact` is for a text inside an interface, such as a dialog.
 */
export const typesetVariants = cva('typeset', {
  variants: {
    size: {
      default: '',
      compact: 'typeset-compact'
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

/**
 * The sizes a text can have.
 */
export type TypesetVariants = VariantProps<typeof typesetVariants>
