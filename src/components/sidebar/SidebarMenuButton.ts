import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the variant classes of a row's main button. On the icon rail it shrinks to a square, padded
 * so that the icon, its first child, sits in the middle and the rest is cut off. The label stays
 * there for assistive technology.
 */
export const sidebarMenuButtonVariants = cva(
  `
    peer/menu-button
    group/menu-button
    flex
    items-center
    gap-2
    overflow-hidden

    w-full
    p-2

    rounded-md

    text-left

    transition-[width,height,padding]
    outline-none

    hover:bg-sidebar-accent
    hover:text-sidebar-accent-foreground
    active:bg-sidebar-accent
    active:text-sidebar-accent-foreground
    focus-visible:ring-2
    focus-visible:ring-sidebar-ring
    disabled:pointer-events-none
    disabled:opacity-50
    aria-disabled:pointer-events-none
    aria-disabled:opacity-50
    data-active:bg-sidebar-active
    data-active:font-medium
    data-active:text-sidebar-active-foreground
    data-[state=open]:hover:bg-sidebar-accent
    data-[state=open]:hover:text-sidebar-accent-foreground
    group-has-data-[sidebar=menu-action]/menu-item:pr-8
    group-data-[collapsible=icon]:size-control!
    group-data-[collapsible=icon]:p-[calc((var(--control-size)-1rem)/2)]!

    [&>span:last-child]:truncate
    [&_svg]:size-4
    [&_svg]:shrink-0
    group-data-[collapsible=icon]:[&>span:last-child]:sr-only
  `,
  {
    variants: {
      variant: {
        default: '',
        outline: `
          bg-background

          shadow-[0_0_0_1px_var(--sidebar-border)]

          hover:shadow-[0_0_0_1px_var(--sidebar-accent)]
        `,
      },
      size: {
        default: 'h-control text-control',
        sm: 'h-control-sm text-xs',
        /*
         * Two lines of text and a picture, so it is as tall as its content needs in every theme. The
         * icon rail keeps the picture, which fills the square.
         */
        lg: 'h-12 text-control group-data-[collapsible=icon]:p-0!',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type SidebarMenuButtonVariants = VariantProps<typeof sidebarMenuButtonVariants>;
