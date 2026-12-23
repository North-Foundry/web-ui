<script setup lang="ts">
/**
 * What the body shows when there is no data: one row with a message across every column. Set
 * `colspan` to the number of columns.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import TableCell from './TableCell.vue';
import { tableEmptyClasses, tableEmptyRowClasses } from './TableEmpty';
import TableRow from './TableRow.vue';

const props = withDefaults(
  defineProps<{ class?: HTMLAttributes['class']; colspan?: number }>(),
  { colspan: 1 },
);
</script>

<template>
  <TableRow :class="tableEmptyRowClasses">
    <TableCell
      data-slot="table-empty"
      :colspan="props.colspan"
      :class="cn(tableEmptyClasses, props.class)"
    >
      <slot />
    </TableCell>
  </TableRow>
</template>
