<script setup lang="ts">
/**
 * The element that shows the tooltip under the pointer or with keyboard focus. It carries no
 * styles of its own: pass `as-child` to make your own control the trigger.
 *
 * A tooltip can sit on any control, so with `as-child` the trigger leaves the child's own
 * `data-slot` in place: a ghost button or a badge keeps the slot the Windows XP and Vista themes
 * find it by. Only a trigger that renders its own element is marked `tooltip-trigger`.
 */
import type { TooltipTriggerProps } from 'reka-ui';
import { TooltipTrigger, useForwardProps } from 'reka-ui';
import { computed } from 'vue';

const props = defineProps<TooltipTriggerProps>();

const forwarded = useForwardProps(props);

/**
 * The forwarded props, plus the trigger's own slot only when it renders its own element: even an
 * undefined `data-slot` would wipe the child's.
 */
const bound = computed(() =>
  props.asChild ? forwarded.value : { ...forwarded.value, 'data-slot': 'tooltip-trigger' },
);
</script>

<template>
  <TooltipTrigger v-bind="bound">
    <slot />
  </TooltipTrigger>
</template>
