import { type VariantProps, cva } from 'class-variance-authority';
import { createContext } from 'reka-ui';
import type { ComputedRef } from 'vue';

/**
 * Returns the root's classes for a kind of tabs: the tab list above its panels, which folder tabs
 * stand on without a gap. Underlined tabs keep a wider one, as fields often follow their line.
 */
export const tabsVariants = cva('flex flex-col', {
  variants: {
    variant: {
      box: 'gap-2',
      border: 'gap-4',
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
