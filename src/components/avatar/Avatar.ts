import { type VariantProps, cva } from 'class-variance-authority'

/**
 * Returns the classes of the avatar circle for a size.
 */
export const avatarVariants = cva(
  `
    relative
    flex
    shrink-0

    overflow-hidden
    rounded-full

    select-none
  `,
  {
    variants: {
      size: {
        sm: 'size-7 text-micro',
        md: 'size-8 text-micro',
        lg: 'size-10 text-control'
      }
    },
    defaultVariants: {
      size: 'md'
    }
  }
)

export type AvatarVariants = VariantProps<typeof avatarVariants>

/**
 * Returns up to two uppercase initials from a name, or from the local part of an email.
 */
export function initialsOf(value: string): string {
  const words = value.split('@')[0]?.split(/[\s._-]+/).filter(Boolean) ?? []

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}
