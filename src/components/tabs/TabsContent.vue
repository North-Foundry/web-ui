<script setup lang="ts">
/**
 * The panel of one tab, shown while that tab is active.
 */
import { reactiveOmit } from '@vueuse/core';
import type { TabsContentProps } from 'reka-ui';
import { TabsContent } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { tabsContentClasses } from './TabsContent';

const props = defineProps<TabsContentProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <TabsContent
    data-slot="tabs-content"
    v-bind="delegatedProps"
    :class="cn(tabsContentClasses, props.class)"
  >
    <slot />
  </TabsContent>
</template>
