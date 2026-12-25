<script setup lang="ts" generic="Destination">
/**
 * A place where a `Draggable` can be dropped. It only says what it stands for: the draggable
 * decides whether to land there and what happens then.
 *
 * With `as-child` an existing element, such as a menu item or a table row, becomes the place and
 * keeps its own `data-slot`, which the themes find it by.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive, useForwardExpose } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { onMounted, onUpdated } from 'vue';

import { cn } from '../../lib/utils';
import { droppableClasses, registerDroppable } from './Droppable';

const props = withDefaults(
  defineProps<
    PrimitiveProps & {
      /** What the place stands for, handed to the draggable's `accepts` and `drop`. */
      value: Destination;
      /** Receives nothing for now. */
      disabled?: boolean;
      class?: HTMLAttributes['class'];
    }
  >(),
  { as: 'div' },
);

const { forwardRef, currentElement } = useForwardExpose();

/**
 * Registers the element on screen, which a child can replace while the place stays.
 */
function register(): void {
  const element = currentElement.value;
  if (element instanceof Element) {
    registerDroppable(element, () => ({ value: props.value, disabled: props.disabled }));
  }
}

onMounted(register);
onUpdated(register);
</script>

<template>
  <Primitive
    :ref="forwardRef"
    :as="props.as"
    :as-child="props.asChild"
    :class="cn(droppableClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
