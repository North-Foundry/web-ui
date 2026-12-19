<script setup lang="ts">
/**
 * One row of the thread. With a `messageId` it can be scrolled to and observed; with
 * `scrollAnchor` the scroller brings it near the top when it appears, as for a new user turn.
 */
import { onBeforeUnmount, onMounted, useTemplateRef, watch, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { messageScrollerItemClasses } from './MessageScrollerItem';
import { useMessageScrollerRegister } from './useMessageScroller';

const props = withDefaults(
  defineProps<{
    messageId?: string;
    scrollAnchor?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  { scrollAnchor: false },
);

const register = useMessageScrollerRegister();

const itemElement = useTemplateRef<HTMLElement>('item');

onMounted(() => {
  if (props.messageId && itemElement.value) {
    register(props.messageId, itemElement.value, null);
  }
});

watch(
  () => props.messageId,
  (messageId, previousMessageId) => {
    const element = itemElement.value;

    if (!element) {
      return;
    }
    if (previousMessageId) {
      register(previousMessageId, null, element);
    }
    if (messageId) {
      register(messageId, element, null);
    }
  },
);

onBeforeUnmount(() => {
  if (props.messageId && itemElement.value) {
    register(props.messageId, null, itemElement.value);
  }
});
</script>

<template>
  <div
    ref="item"
    data-slot="message-scroller-item"
    :data-message-id="messageId"
    :data-scroll-anchor="scrollAnchor ? 'true' : 'false'"
    :class="cn(messageScrollerItemClasses, props.class)"
  >
    <slot />
  </div>
</template>
