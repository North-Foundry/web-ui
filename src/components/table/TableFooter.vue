<script setup lang="ts">
/**
 * The table's foot: rows that sum up the columns, such as totals.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { tableFooterClasses } from './TableFooter'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <tfoot
    data-slot="table-footer"
    :class="cn(tableFooterClasses, props.class)"
  >
    <slot />
  </tfoot>
</template>
