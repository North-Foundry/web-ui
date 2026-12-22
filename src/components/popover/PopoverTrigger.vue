<script setup lang="ts">
/**
 * The control that opens the popover. It carries no styles of its own: pass `as-child` to make
 * your own control the trigger.
 *
 * Like the tooltip's trigger, with `as-child` it leaves the child's own `data-slot` in place, so
 * a button keeps the slot the Windows XP and Vista themes find it by. Only a trigger that renders
 * its own element is marked `popover-trigger`.
 */
import type { PopoverTriggerProps } from 'reka-ui';
import { PopoverTrigger, useForwardProps } from 'reka-ui';
import { computed } from 'vue';

const props = defineProps<PopoverTriggerProps>();

const forwarded = useForwardProps(props);

/**
 * The forwarded props, plus the trigger's own slot only when it renders its own element: even an
 * undefined `data-slot` would wipe the child's.
 */
const bound = computed(() =>
  props.asChild ? forwarded.value : { ...forwarded.value, 'data-slot': 'popover-trigger' },
);
</script>

<template>
  <PopoverTrigger v-bind="bound">
    <slot />
  </PopoverTrigger>
</template>
