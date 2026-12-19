<script setup lang="ts">
/**
 * The list of messages, announced as a log. It watches its children and its size, and ends with
 * the hidden spacer the scroller grows to hold a new turn near the top.
 */
import { onBeforeUnmount, onMounted, useTemplateRef, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { messageScrollerContentClasses } from './MessageScrollerContent';
import { useMessageScrollerContext } from './useMessageScroller';

const props = defineProps<{
  class?: HTMLAttributes['class'];
  spacerClass?: HTMLAttributes['class'];
}>();

const { handleContentChange, handleResize, setContentElement, setSpacerElement } = useMessageScrollerContext();

const contentElement = useTemplateRef<HTMLElement>('content');
const spacerElement = useTemplateRef<HTMLElement>('spacer');

let mutationObserver: MutationObserver | null = null;
let resizeObserver: ResizeObserver | null = null;
let resizeFrame = 0;

onMounted(() => {
  const content = contentElement.value;

  if (!content) {
    return;
  }

  setContentElement(content);
  setSpacerElement(spacerElement.value ?? null);
  handleContentChange();

  if (typeof MutationObserver !== 'undefined') {
    mutationObserver = new MutationObserver(() => handleContentChange());
    mutationObserver.observe(content, { childList: true });
  }
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(handleResize);
    });
    resizeObserver.observe(content);
  }
});

onBeforeUnmount(() => {
  window.cancelAnimationFrame(resizeFrame);
  mutationObserver?.disconnect();
  resizeObserver?.disconnect();
  mutationObserver = null;
  resizeObserver = null;
  setContentElement(null);
  setSpacerElement(null);
});
</script>

<template>
  <div
    ref="content"
    data-slot="message-scroller-content"
    role="log"
    aria-relevant="additions"
    :class="cn(messageScrollerContentClasses, props.class)"
  >
    <slot />
    <div
      ref="spacer"
      aria-hidden="true"
      data-message-scroller-spacer=""
      hidden
      :class="props.spacerClass"
    />
  </div>
</template>
