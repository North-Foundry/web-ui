<script setup lang="ts">
/**
 * The scrolling region of the thread. Wheel, touch and scrolling keys hand control back to the
 * reader; its size changes keep the live edge or the anchored turn in place.
 */
import { onBeforeUnmount, onMounted, useTemplateRef, watch, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { messageScrollerViewportClasses } from './MessageScrollerViewport';
import { SCROLL_KEYS, useMessageScrollerContext } from './useMessageScroller';

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'];
    /** Keeps the reading position when older messages are added above. */
    preserveScrollOnPrepend?: boolean;
  }>(),
  { preserveScrollOnPrepend: true },
);

const {
  autoscrolling,
  handleResize,
  scrollableAttr,
  setPreserveScrollOnPrepend,
  setViewportElement,
  syncAfterScroll,
  userScrollIntent,
} = useMessageScrollerContext();

const viewportElement = useTemplateRef<HTMLElement>('viewport');

watch(() => props.preserveScrollOnPrepend, setPreserveScrollOnPrepend, { immediate: true });

let resizeObserver: ResizeObserver | null = null;
let resizeFrame = 0;

/**
 * Treats a scrolling key as the reader taking over.
 */
function onKeyDown(event: KeyboardEvent): void {
  if (SCROLL_KEYS.has(event.key)) {
    userScrollIntent();
  }
}

onMounted(() => {
  const viewport = viewportElement.value;
  setViewportElement(viewport);

  if (!viewport || typeof ResizeObserver === 'undefined') {
    return;
  }

  resizeObserver = new ResizeObserver(() => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(handleResize);
  });
  resizeObserver.observe(viewport);
});

onBeforeUnmount(() => {
  window.cancelAnimationFrame(resizeFrame);
  resizeObserver?.disconnect();
  resizeObserver = null;
  setViewportElement(null);
});
</script>

<template>
  <div
    ref="viewport"
    data-slot="message-scroller-viewport"
    role="region"
    tabindex="0"
    :data-scrollable="scrollableAttr"
    :data-autoscrolling="autoscrolling ? '' : undefined"
    :class="cn(messageScrollerViewportClasses, props.class)"
    @scroll="syncAfterScroll()"
    @wheel.passive="userScrollIntent()"
    @touchmove.passive="userScrollIntent()"
    @keydown="onKeyDown"
  >
    <slot />
  </div>
</template>
