<script setup lang="ts">
/**
 * The root of a context menu: pairs an area of the page with the menu that a right click on it
 * opens at the pointer, as do the keyboard's menu key and, on a touch screen, a long press.
 */
import type { ContextMenuRootEmits, ContextMenuRootProps } from 'reka-ui';
import { ContextMenuRoot, useForwardPropsEmits } from 'reka-ui';

const props = withDefaults(defineProps<ContextMenuRootProps>(), {
  open: undefined,
  modal: true,
});
const emits = defineEmits<ContextMenuRootEmits>();

const forwarded = useForwardPropsEmits(props, emits);
</script>

<template>
  <ContextMenuRoot v-bind="forwarded">
    <slot />
  </ContextMenuRoot>
</template>
