<script setup lang="ts">
/**
 * Shares one opening delay between the tooltips inside it: once one has opened, moving to the
 * next opens it at once. Without it each tooltip opens without delay.
 */
import type { TooltipProviderProps } from 'reka-ui';
import { TooltipProvider } from 'reka-ui';

const props = withDefaults(defineProps<TooltipProviderProps>(), {
  delayDuration: 0,
});
</script>

<template>
  <TooltipProvider v-bind="props">
    <slot />
  </TooltipProvider>
</template>
