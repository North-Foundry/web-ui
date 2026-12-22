<script setup lang="ts">
/**
 * A set of panels shown one at a time, chosen from a row of tabs, with Reka's keyboard handling.
 * The tabs come in three kinds; without one, each theme draws the kind that is its own.
 */
import { reactiveOmit } from '@vueuse/core';
import type { TabsRootEmits, TabsRootProps } from 'reka-ui';
import { TabsRoot, useForwardPropsEmits } from 'reka-ui';
import { computed, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type TabsVariants, provideTabsSettings, tabsVariants } from './Tabs';

interface Props extends TabsRootProps {
  /**
   * `box` for keys in a tray, `border` for labels underlined on a line, `lift` for folder tabs
   * standing on their panel.
   */
  variant?: TabsVariants['variant'];
  class?: HTMLAttributes['class'];
}

const props = defineProps<Props>();
const emits = defineEmits<TabsRootEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'variant');
const forwarded = useForwardPropsEmits(delegatedProps, emits);

provideTabsSettings({ variant: computed(() => props.variant) });
</script>

<template>
  <TabsRoot
    v-slot="slotProps"
    data-slot="tabs"
    :data-variant="variant"
    v-bind="forwarded"
    :class="cn(tabsVariants({ variant }), props.class)"
  >
    <slot v-bind="slotProps" />
  </TabsRoot>
</template>
