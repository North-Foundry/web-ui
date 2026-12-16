<script setup lang="ts">
/**
 * One tab, which shows the panel with the same value.
 */
import { reactiveOmit } from '@vueuse/core';
import type { TabsTriggerProps } from 'reka-ui';
import { TabsTrigger, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { tabsTriggerClasses } from './TabsTrigger';

const props = defineProps<TabsTriggerProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
const forwardedProps = useForwardProps(delegatedProps);
</script>

<template>
  <TabsTrigger
    data-slot="tabs-trigger"
    v-bind="forwardedProps"
    :class="cn(tabsTriggerClasses, props.class)"
  >
    <slot />
  </TabsTrigger>
</template>
