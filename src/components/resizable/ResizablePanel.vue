<script setup lang="ts">
/**
 * One of the panels of a group, sized in percent or, with `size-unit="px"`, in pixels. A collapsible
 * panel closes when dragged below its smallest size; its slot and its ref can also `collapse`,
 * `expand` and `resize` it.
 */
import type { SplitterPanelEmits, SplitterPanelProps } from 'reka-ui';
import { SplitterPanel, useForwardExpose, useForwardPropsEmits } from 'reka-ui';

const props = defineProps<SplitterPanelProps>();
const emits = defineEmits<SplitterPanelEmits>();

const forwarded = useForwardPropsEmits(props, emits);
const { forwardRef } = useForwardExpose();
</script>

<template>
  <SplitterPanel
    :ref="forwardRef"
    v-slot="slotProps"
    data-slot="resizable-panel"
    v-bind="forwarded"
  >
    <slot v-bind="slotProps" />
  </SplitterPanel>
</template>
