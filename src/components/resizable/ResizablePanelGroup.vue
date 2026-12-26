<script setup lang="ts">
/**
 * Panels that share the space of their container, side by side or stacked, with a handle between
 * each and the next. It fills its container, which sets its size. With `auto-save-id` the browser
 * remembers the sizes.
 */
import type { SplitterGroupEmits, SplitterGroupProps } from 'reka-ui'
import { SplitterGroup, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<SplitterGroupProps>()
const emits = defineEmits<SplitterGroupEmits>()

const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <SplitterGroup
    v-slot="slotProps"
    data-slot="resizable-panel-group"
    v-bind="forwarded"
  >
    <slot v-bind="slotProps" />
  </SplitterGroup>
</template>
