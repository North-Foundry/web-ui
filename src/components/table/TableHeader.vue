<script setup lang="ts">
/**
 * The table's head: the rows that name its columns.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { tableHeaderClasses } from './TableHeader'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <thead
    data-slot="table-header"
    :class="cn(tableHeaderClasses, props.class)"
  >
    <slot />
  </thead>
</template>
