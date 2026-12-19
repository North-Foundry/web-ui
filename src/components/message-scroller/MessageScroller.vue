<script setup lang="ts">
/**
 * The frame of a message thread. It exposes which edges can still be scrolled to through
 * `data-scrollable` and marks programmatic scrolling with `data-autoscrolling`.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { messageScrollerClasses } from './MessageScroller';
import { useMessageScrollerContext } from './useMessageScroller';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

const { autoscrolling, scrollableAttr } = useMessageScrollerContext();
</script>

<template>
  <div
    data-slot="message-scroller"
    :data-scrollable="scrollableAttr"
    :data-autoscrolling="autoscrolling ? '' : undefined"
    :class="cn(messageScrollerClasses, props.class)"
  >
    <slot />
  </div>
</template>
