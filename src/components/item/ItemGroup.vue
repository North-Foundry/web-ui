<script setup lang="ts">
/**
 * A list of items, announced as one, with a gap that follows their size.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { provideItemGroup } from './Item';
import { itemGroupClasses } from './ItemGroup';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

provideItemGroup({ list: true });
</script>

<template>
  <div data-slot="item-group" role="list" :class="cn(itemGroupClasses, props.class)">
    <slot />
  </div>
</template>
