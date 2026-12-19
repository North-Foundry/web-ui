<script setup lang="ts">
/**
 * Owns the scroll state of one message thread and shares it with the scroller parts inside.
 */
import type { MessageScrollerProviderProps } from './useMessageScroller';
import { provideMessageScroller } from './useMessageScroller';

const props = defineProps<MessageScrollerProviderProps>();

provideMessageScroller(props);
</script>

<template>
  <slot />
</template>
