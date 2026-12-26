<script setup lang="ts">
/**
 * The root of a submenu: pairs a sub-trigger item with the panel it opens beside the menu.
 */
import type { ContextMenuSubEmits, ContextMenuSubProps } from 'reka-ui'
import { ContextMenuSub, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<ContextMenuSubProps>()
const emits = defineEmits<ContextMenuSubEmits>()

const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <ContextMenuSub
    v-slot="slotProps"
    data-slot="context-menu-sub"
    v-bind="forwarded"
  >
    <slot v-bind="slotProps" />
  </ContextMenuSub>
</template>
