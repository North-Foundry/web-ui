import type { VariantProps } from 'class-variance-authority';
import { createContext } from 'reka-ui';
import type { ComputedRef } from 'vue';

import type { toggleGroupItemVariants } from './ToggleGroupItem';

export type ToggleGroupVariants = VariantProps<typeof toggleGroupItemVariants>;

/**
 * What the group shares with its items beyond reka-ui's own context.
 */
interface ToggleGroupSettings {
  /**
   * The step of the control scale that every item takes.
   */
  size: ComputedRef<ToggleGroupVariants['size']>;
}

export const [injectToggleGroupSettings, provideToggleGroupSettings] =
  createContext<ToggleGroupSettings>('ToggleGroup');
