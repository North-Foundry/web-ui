<script setup lang="ts">
/**
 * A value as the table writes it when its column has no presenter, with a dash for a missing one.
 */
import { computed } from 'vue'

import { formatValue } from './core/format'
import { isEmptyValue } from './core/model'

const props = defineProps<{
  value: unknown,
  locale: string,
  /**
   * Read in place of the dash.
   */
  emptyLabel: string
}>()

const isEmpty = computed(() => isEmptyValue(props.value))
</script>

<template>
  <template v-if="isEmpty">
    <span
      aria-hidden="true"
      class="text-muted-foreground"
    >—</span>
    <span class="sr-only">{{ props.emptyLabel }}</span>
  </template>
  <template v-else>{{ formatValue(props.value, props.locale) }}</template>
</template>
