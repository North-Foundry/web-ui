<script setup lang="ts">
/**
 * The root of a tooltip: pairs a trigger with its label and holds whether it is open. Inside a
 * `TooltipProvider` it shares the provider's delay; on its own it brings a provider of its own,
 * as shadcn-vue's does, and opens without delay unless `delay-duration` says otherwise.
 */
import type { TooltipRootEmits, TooltipRootProps } from 'reka-ui'
import {
  TooltipProvider,
  TooltipRoot,
  injectTooltipProviderContext,
  useForwardPropsEmits
} from 'reka-ui'

const props = defineProps<TooltipRootProps>()
const emits = defineEmits<TooltipRootEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const provider = injectTooltipProviderContext(null)
</script>

<template>
  <TooltipRoot
    v-if="provider"
    v-slot="slotProps"
    data-slot="tooltip"
    v-bind="forwarded"
  >
    <slot v-bind="slotProps" />
  </TooltipRoot>
  <TooltipProvider
    v-else
    :delay-duration="0"
  >
    <TooltipRoot
      v-slot="slotProps"
      data-slot="tooltip"
      v-bind="forwarded"
    >
      <slot v-bind="slotProps" />
    </TooltipRoot>
  </TooltipProvider>
</template>
