<script setup lang="ts">
/**
 * An element the panel lines up with in place of the trigger.
 */
import type { PopoverAnchorProps } from 'reka-ui'
import { PopoverAnchor, useForwardProps } from 'reka-ui'

const props = defineProps<PopoverAnchorProps>()

const forwarded = useForwardProps(props)
</script>

<template>
  <PopoverAnchor
    data-slot="popover-anchor"
    v-bind="forwarded"
  >
    <slot />
  </PopoverAnchor>
</template>
