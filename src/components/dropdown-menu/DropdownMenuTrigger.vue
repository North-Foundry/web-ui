<script setup lang="ts">
/**
 * The control that opens the menu. It carries no styles of its own: style it directly, or pass
 * `as-child` to make your own element the trigger.
 */
import type { DropdownMenuTriggerProps } from 'reka-ui'
import { DropdownMenuTrigger, useForwardProps } from 'reka-ui'

const props = defineProps<DropdownMenuTriggerProps>()

const forwarded = useForwardProps(props)
</script>

<template>
  <DropdownMenuTrigger
    data-slot="dropdown-menu-trigger"
    v-bind="forwarded"
  >
    <slot />
  </DropdownMenuTrigger>
</template>
