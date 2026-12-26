<script setup lang="ts">
/**
 * The table's rows of data.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { tableBodyClasses } from './TableBody'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <tbody
    data-slot="table-body"
    :class="cn(tableBodyClasses, props.class)"
  >
    <slot />
  </tbody>
</template>
