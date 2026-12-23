<script setup lang="ts">
/**
 * A cell of data. Set `numeric` for figures that are compared down the column.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { tableCellVariants } from './TableCell';

const props = defineProps<{ class?: HTMLAttributes['class']; numeric?: boolean }>();
</script>

<template>
  <td
    data-slot="table-cell"
    :data-numeric="props.numeric ? '' : undefined"
    :class="cn(tableCellVariants({ numeric: props.numeric }), props.class)"
  >
    <slot />
  </td>
</template>
