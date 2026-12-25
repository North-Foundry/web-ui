/**
 * The shadcn-vue item (new-york style), adapted to the North Foundry theme.
 *
 * A row of media, text and actions. A link or a button used as the item answers the pointer over its
 * whole surface.
 *
 * Each size has its use: `default` for an item that stands on its own, such as a setting or a link
 * to a page; `sm` for the entries of a list; `xs` for long, dense lists, where the description
 * follows the title on one line.
 */
import { type VariantProps, cva } from 'class-variance-authority';
import { createContext } from 'reka-ui';

/** What a group tells the items inside it. */
interface ItemGroupContext {
  /** Whether the items stand in a list, and so are announced as its entries. */
  list: boolean;
  /** Whether the items touch and share the line between them. */
  joined: boolean;
}

export const [injectItemGroup, provideItemGroup] = createContext<ItemGroupContext>('ItemGroup');

/**
 * Returns the item's variant and size classes.
 */
export const itemVariants = cva(
  `
    group/item
    flex
    items-center

    w-full

    rounded-md
    border

    text-left
    text-control

    transition-colors
    outline-none

    focus-visible:border-ring
    focus-visible:ring-[3px]
    focus-visible:ring-ring/50
    [&:is(a,button):hover]:bg-accent
    [&:is(a,button):hover]:text-accent-foreground
  `,
  {
    variants: {
      variant: {
        default: 'border-transparent',
        outline: 'border-border',
        muted: 'border-transparent bg-muted',
      },
      size: {
        default: 'gap-3 px-4 py-3',
        sm: 'gap-3 px-3 py-2',
        xs: 'gap-2 px-2 py-1',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

/**
 * Classes of an item in a joined group. Neighbours overlap by their border, so one line runs between
 * them, and only the ends of the list are rounded. An item is either the group's child or inside the
 * element that makes it a list entry, hence the two selectors for each end.
 */
export const joinedItemClasses = `
  relative

  -mt-px

  rounded-none
  border-t-border

  focus-visible:z-10
  [[data-slot=item-group]>&:first-child]:rounded-t-md
  [[data-slot=item-group]>&:last-child]:rounded-b-md
  [[data-slot=item-group]>:first-child>&]:rounded-t-md
  [[data-slot=item-group]>:last-child>&]:rounded-b-md
  not-focus-visible:data-[variant=default]:[[data-slot=item-group]>&:first-child]:border-t-transparent
  not-focus-visible:data-[variant=default]:[[data-slot=item-group]>:first-child>&]:border-t-transparent
`;

export type ItemVariants = VariantProps<typeof itemVariants>;
