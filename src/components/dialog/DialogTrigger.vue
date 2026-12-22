<script setup lang="ts">
/**
 * The control that opens the dialog. It carries no styles of its own: pass `as-child` to make your
 * own button the control.
 *
 * With `as-child` it leaves the child's own `data-slot` in place, so a button keeps the slot the
 * Windows XP and Vista themes find it by. Only a control that renders its own element is marked
 * `dialog-trigger`.
 */
import type { DialogTriggerProps } from 'reka-ui';
import { DialogTrigger, useForwardProps } from 'reka-ui';
import { computed } from 'vue';

const props = defineProps<DialogTriggerProps>();

const forwarded = useForwardProps(props);

/**
 * The forwarded props, plus the control's own slot only when it renders its own element: even an
 * undefined `data-slot` would wipe the child's.
 */
const bound = computed(() =>
  props.asChild ? forwarded.value : { ...forwarded.value, 'data-slot': 'dialog-trigger' },
);
</script>

<template>
  <DialogTrigger v-bind="bound">
    <slot />
  </DialogTrigger>
</template>
