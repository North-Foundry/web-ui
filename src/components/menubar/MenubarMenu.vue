<script setup lang="ts">
/**
 * One menu of the bar: pairs a title with the panel it opens. Its `value` names it in the bar's
 * `v-model`, which holds the open menu.
 */
import type { MenubarMenuProps } from 'reka-ui'
import { MenubarMenu } from 'reka-ui'

const props = defineProps<MenubarMenuProps>()
</script>

<template>
  <MenubarMenu
    data-slot="menubar-menu"
    v-bind="props"
  >
    <slot />
  </MenubarMenu>
</template>
