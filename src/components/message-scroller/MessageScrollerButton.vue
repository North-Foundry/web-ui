<script setup lang="ts">
/**
 * Jumps to the newest or the first message. It stays out of the tab order and hidden while the
 * thread already shows that edge.
 */
import { ArrowDown } from '@lucide/vue';
import { computed, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { Button, type ButtonVariants } from '../button';
import { messageScrollerButtonClasses } from './MessageScrollerButton';
import {
  type MessageScrollerButtonDirection,
  useMessageScroller,
  useMessageScrollerScrollable,
} from './useMessageScroller';

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'];
    direction?: MessageScrollerButtonDirection;
    behavior?: ScrollBehavior;
    variant?: ButtonVariants['variant'];
    size?: ButtonVariants['size'];
    /** Accessible name; English by default, so pass a translated one. */
    label?: string;
  }>(),
  {
    direction: 'end',
    behavior: 'smooth',
    variant: 'outline',
    size: 'icon-sm',
    label: undefined,
  },
);

const { scrollToEnd, scrollToStart } = useMessageScroller();
const scrollable = useMessageScrollerScrollable();

const active = computed(() => (props.direction === 'start' ? scrollable.value.start : scrollable.value.end));
const accessibleName = computed(
  () => props.label ?? (props.direction === 'end' ? 'Scroll to the latest message' : 'Scroll to the first message'),
);

/**
 * Scrolls towards the button's edge and drops focus, since the button hides once it gets there.
 */
function onClick(event: MouseEvent): void {
  if (!active.value) {
    return;
  }

  (event.currentTarget as HTMLElement | null)?.blur();

  if (event.defaultPrevented) {
    return;
  }
  if (props.direction === 'start') {
    scrollToStart({ behavior: props.behavior });
  } else {
    scrollToEnd({ behavior: props.behavior });
  }
}
</script>

<template>
  <Button
    data-slot="message-scroller-button"
    :data-direction="direction"
    :data-active="active ? 'true' : 'false'"
    :variant="variant"
    :size="size"
    :inert="!active"
    :tabindex="active ? undefined : -1"
    :aria-label="accessibleName"
    :title="accessibleName"
    :class="cn(messageScrollerButtonClasses, props.class)"
    @click="onClick"
  >
    <slot>
      <ArrowDown />
    </slot>
  </Button>
</template>
