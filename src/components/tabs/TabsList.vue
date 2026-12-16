<script setup lang="ts">
/**
 * The row that holds the tabs; arrow keys move between them.
 */
import { reactiveOmit } from '@vueuse/core';
import type { TabsListProps } from 'reka-ui';
import { TabsList } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { tabsListClasses } from './TabsList';

const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <TabsList data-slot="tabs-list" v-bind="delegatedProps" :class="cn(tabsListClasses, props.class)">
    <slot />
  </TabsList>
</template>
