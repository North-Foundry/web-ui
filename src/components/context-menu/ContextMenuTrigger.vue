<script setup lang="ts">
/**
 * The area that opens the menu. Give it, or something inside it, a place in the tab order, so that
 * the menu opens from the keyboard too. While `disabled` it leaves the browser's own menu alone.
 */
import type { ContextMenuTriggerProps } from 'reka-ui'
import { ContextMenuTrigger, useForwardProps } from 'reka-ui'

const props = defineProps<ContextMenuTriggerProps>()

const forwarded = useForwardProps(props)
</script>

<template>
  <ContextMenuTrigger
    data-slot="context-menu-trigger"
    v-bind="forwarded"
  >
    <slot />
  </ContextMenuTrigger>
</template>
