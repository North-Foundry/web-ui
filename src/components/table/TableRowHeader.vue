<script setup lang="ts">
/**
 * The cell that names its row, such as a customer or an invoice number. Screen readers can say it
 * with the other cells of the row, so each row should have one.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { tableRowHeaderClasses } from './TableRowHeader';

const props = withDefaults(
  defineProps<{ class?: HTMLAttributes['class']; scope?: 'row' | 'rowgroup' }>(),
  { scope: 'row' },
);
</script>

<template>
  <th
    data-slot="table-row-header"
    :scope="props.scope"
    :class="cn(tableRowHeaderClasses, props.class)"
  >
    <slot />
  </th>
</template>
