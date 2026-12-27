import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge taught the theme's own scales. Without them it reads `text-control` or
 * `text-caption` as a text colour and drops it next to `text-foreground`, and it cannot tell that
 * `h-control` and `h-12` set the same property, or that `font-book` is a weight and not a family.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'micro',
        'caption',
        'heading',
        'intro',
        'lede',
        'title',
        'headline',
        'display',
        'control',
        'control-touch'
      ],
      'font-weight': ['book'],
      spacing: ['control', 'control-xs', 'control-sm', 'control-lg']
    }
  }
})

/**
 * Joins class names, letting later Tailwind utilities win over conflicting earlier ones.
 *
 * shadcn-vue components import this helper as `cn`.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
