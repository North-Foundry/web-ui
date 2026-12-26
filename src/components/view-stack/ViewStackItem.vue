<script setup lang="ts">
/**
 * One view of the stack. Write the views in the order people go through them.
 */
import { type HTMLAttributes, onBeforeUnmount, useTemplateRef } from 'vue';

import { cn } from '../../lib/utils';
import Motion from '../motion/Motion.vue';
import { injectViewStack } from './ViewStack';
import { viewStackItemClasses } from './ViewStackItem';

const props = defineProps<{
  /** The name `view` calls it by. It does not change. */
  value: string;
  class?: HTMLAttributes['class'];
}>();

defineSlots<{ default?: () => unknown }>();

const { view, effects, register, setMoving } = injectViewStack();
const panel = useTemplateRef<HTMLElement>('panel');

onBeforeUnmount(register(props.value, () => panel.value));
</script>

<template>
  <Motion
    :enter="effects.enter"
    :leave="effects.leave"
    @start="setMoving($event, true)"
    @end="setMoving($event, false)"
  >
    <div
      v-if="view === value"
      ref="panel"
      data-slot="view-stack-item"
      tabindex="-1"
      :class="cn(viewStackItemClasses, props.class)"
    >
      <slot />
    </div>
  </Motion>
</template>
