<script setup lang="ts">
/**
 * The heading of a column, or of several with `scope="colgroup"` and `colspan`. Set `numeric` on
 * it and on the cells below for a column of figures.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { tableHeadVariants } from './TableHead';

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'];
    numeric?: boolean;
    scope?: 'col' | 'colgroup';
  }>(),
  { scope: 'col' },
);
</script>

<template>
  <th
    data-slot="table-head"
    :scope="props.scope"
    :data-numeric="props.numeric ? '' : undefined"
    :class="cn(tableHeadVariants({ numeric: props.numeric }), props.class)"
  >
    <slot />
  </th>
</template>
