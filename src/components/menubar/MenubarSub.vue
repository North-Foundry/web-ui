<script setup lang="ts">
/**
 * The root of a submenu: pairs a sub-trigger item with the panel it opens beside the menu.
 */
import type { MenubarSubEmits, MenubarSubProps } from 'reka-ui'
import { MenubarSub, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<MenubarSubProps>()
const emits = defineEmits<MenubarSubEmits>()

const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <MenubarSub
    v-slot="slotProps"
    data-slot="menubar-sub"
    v-bind="forwarded"
  >
    <slot v-bind="slotProps" />
  </MenubarSub>
</template>
