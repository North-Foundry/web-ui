import { type VariantProps, cva } from 'class-variance-authority';
import { createContext } from 'reka-ui';
import type { ComputedRef } from 'vue';

/**
 * Returns the root's classes for a kind of tabs: the tab list above its panels, which folder tabs
 * stand on without a gap.
 */
export const tabsVariants = cva('flex flex-col', {
  variants: {
    variant: {
      box: 'gap-2',
      border: 'gap-2',
      lift: 'gap-0',
    },
  },
  defaultVariants: {
    variant: 'box',
  },
});

export type TabsVariants = VariantProps<typeof tabsVariants>;

/** What the root shares with its parts beyond reka-ui's own context. */
interface TabsSettings {
  /** The kind of tabs asked for, or nothing for the theme's own. */
  variant: ComputedRef<TabsVariants['variant']>;
}

export const [injectTabsSettings, provideTabsSettings] = createContext<TabsSettings>('Tabs');
