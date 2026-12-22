<script setup lang="ts">
/**
 * A control that closes the dialog, such as a Cancel button in its footer. It carries no styles
 * of its own: pass `as-child` to make your own button the control.
 *
 * With `as-child` it leaves the child's own `data-slot` in place, so a button keeps the slot the
 * Windows XP and Vista themes find it by. Only a control that renders its own element is marked
 * `dialog-close`.
 */
import type { DialogCloseProps } from 'reka-ui';
import { DialogClose, useForwardProps } from 'reka-ui';
import { computed } from 'vue';

const props = defineProps<DialogCloseProps>();

const forwarded = useForwardProps(props);

/**
 * The forwarded props, plus the control's own slot only when it renders its own element: even an
 * undefined `data-slot` would wipe the child's.
 */
const bound = computed(() =>
  props.asChild ? forwarded.value : { ...forwarded.value, 'data-slot': 'dialog-close' },
);
</script>

<template>
  <DialogClose v-bind="bound">
    <slot />
  </DialogClose>
</template>
