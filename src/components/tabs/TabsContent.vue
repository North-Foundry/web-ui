<script setup lang="ts">
/**
 * The panel of one tab, shown while that tab is active.
 */
import { reactiveOmit } from '@vueuse/core';
import type { TabsContentProps } from 'reka-ui';
import { TabsContent } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { injectTabsSettings } from './Tabs';
import { tabsContentVariants } from './TabsContent';

const props = defineProps<TabsContentProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const { variant } = injectTabsSettings();
</script>

<template>
  <TabsContent
    data-slot="tabs-content"
    :data-variant="variant"
    v-bind="delegatedProps"
    :class="cn(tabsContentVariants({ variant }), props.class)"
  >
    <slot />
  </TabsContent>
</template>
