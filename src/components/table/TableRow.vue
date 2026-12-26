<script setup lang="ts">
/**
 * One row of the head, body or foot. Set `data-state="selected"` on a chosen row, and show the
 * choice with a control too, such as a checkbox, since the colour alone does not tell everyone.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { tableRowClasses } from './TableRow'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <tr
    data-slot="table-row"
    :class="cn(tableRowClasses, props.class)"
  >
    <slot />
  </tr>
</template>
