import { type VariantProps, cva } from 'class-variance-authority'

/**
 * Returns the row's classes for a kind of tabs: a muted tray that hugs its tabs, at the control
 * height when they fit in a row, a line across the container, or a bare row that overlaps the panel's top edge. Tabs that do
 * not fit go on to another row, so none sticks out past the panel or is hidden, or stay on one that
 * scrolls sideways. `--tabs-ground` is what the arrows of a scrolling row fade into.
 */
export const tabsListVariants = cva(
  `
    max-w-full

    text-muted-foreground
  `,
  {
    variants: {
      variant: {
        box: `
          inline-flex
          items-center
          justify-start

          w-fit
          p-0.75
          pb-1

          rounded-lg

          bg-muted
        `,
        border: `
          flex
          items-end

          w-full

          border-b
          border-border
        `,
        lift: `
          relative
          flex
          items-end

          w-full
          -mb-px
          px-2
        `
      },
      overflow: {
        wrap: 'flex-wrap',
        scroll: `
          flex-nowrap

          overflow-x-auto
          overflow-y-hidden
          overscroll-x-contain
          [scrollbar-width:none]

          *:shrink-0
          *:transition-opacity
          *:data-cut:opacity-0
        `
      }
    },
    compoundVariants: [
      { variant: 'box', overflow: 'scroll', class: '[--tabs-ground:var(--muted)]' }
    ],
    defaultVariants: {
      variant: 'box',
      overflow: 'wrap'
    }
  }
)

export type TabsListVariants = VariantProps<typeof tabsListVariants>

/**
 * Returns the classes of the arrow at one end of a scrolling row. It stays at the edge over the tabs,
 * which fade under it unless they are folder tabs. Its size and offsets follow the row's own spacing.
 */
export const tabsScrollArrowVariants = cva(
  `
    pointer-events-none
    sticky
    z-10
    flex
    items-center
    self-stretch
  `,
  {
    variants: {
      side: {
        left: 'justify-start',
        right: 'justify-end'
      },
      fade: {
        true: `
          from-(--tabs-ground,var(--background))
          from-55%
          to-transparent
        `,
        false: ''
      }
    },
    compoundVariants: [
      { side: 'left', fade: true, class: 'bg-linear-to-r' },
      { side: 'right', fade: true, class: 'bg-linear-to-l' }
    ]
  }
)
