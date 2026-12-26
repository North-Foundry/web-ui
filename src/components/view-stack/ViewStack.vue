<script setup lang="ts">
/**
 * Views that take each other's place, such as a list and the entry opened from it. The one named by
 * `view` is on screen; it enters from one side or the other by its place among the views, so going
 * to a later one moves forward and to an earlier one back.
 *
 * Only the view on screen is rendered. The scroll position and the focus are looked after: give the
 * controls that open another view an `id`, so that the focus finds them again on the way back.
 */
import { type HTMLAttributes, computed, shallowReactive, toRef, useTemplateRef } from 'vue';

import { cn } from '../../lib/utils';
import {
  type ViewStackAnimation,
  provideViewStack,
  viewStackClasses,
  viewStackEffects,
} from './ViewStack';
import { useViewChange } from './useViewChange';

const props = withDefaults(
  defineProps<{
    /** The value of the view on screen. */
    view: string;
    /** `slide`, `depth`, `cube`, `dither` or `tube`. */
    animation?: ViewStackAnimation;
    class?: HTMLAttributes['class'];
  }>(),
  { animation: 'slide' },
);

defineSlots<{ default?: () => unknown }>();

const stack = useTemplateRef<HTMLElement>('stack');
const views = new Map<string, () => HTMLElement | null>();
const moving = shallowReactive(new Set<Element>());
const direction = useViewChange(() => props.view, stack, views);

provideViewStack({
  view: toRef(props, 'view'),
  effects: computed(() => viewStackEffects[props.animation][direction.value]),
  register(value, element) {
    views.set(value, element);
    return () => views.delete(value);
  },
  setMoving(element, isMoving) {
    if (isMoving) {
      moving.add(element);
    } else {
      moving.delete(element);
    }
  },
});
</script>

<template>
  <div
    ref="stack"
    data-slot="view-stack"
    :data-moving="moving.size ? '' : undefined"
    :class="cn(viewStackClasses, props.class)"
  >
    <slot />
  </div>
</template>
