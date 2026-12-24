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

export type ItemVariants = VariantProps<typeof itemVariants>;
