<script setup lang="ts" generic="Value, Destination">
/**
 * A block to drag with the mouse onto a `Droppable`. A replica of it follows the pointer. Released
 * where it is not accepted, or with Escape, the replica travels back to the block.
 * Released where it is accepted, it travels to the block that arrives there, or into the place when
 * none does. The block leaves its old place with an effect, and those around it close the gap.
 *
 * Touch and pen are left to scrolling and swiping, and the keyboard cannot drag, so give every drop
 * a command of its own as well, such as an item in a menu.
 */
import type { PrimitiveProps } from 'reka-ui'
import { Primitive, useForwardExpose } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { onBeforeUnmount } from 'vue'

import { cn } from '../../lib/utils'
import { type SoftLanding, type SoftLeaving, startDrag } from './Draggable'

const props = withDefaults(
  defineProps<
    PrimitiveProps & {
      /** What is dragged, read when the press begins so that later changes cannot alter it. */
      value: Value,
      /** How many things the value holds; more than one is shown beside the pointer. */
      count?: number,
      /** Whether the value can land on a place. Without it, every place accepts it. */
      accepts?: (destination: Destination, value: Value) => boolean,
      /**
       * Whether an accepted replica travels to its new spot; if not, it fades out where released.
       * An object also chooses how it gives way to a block of another size, and for how long.
       */
      softLanding?: boolean | SoftLanding,
      /**
       * Whether the block fades from its old place once a drop has taken it away; if not, it goes at
       * once. An object chooses another effect, such as those of `Motion`, and for how long.
       */
      softLeaving?: boolean | SoftLeaving,
      disabled?: boolean,
      class?: HTMLAttributes['class']
    }
  >(),
  { as: 'div', count: 1, accepts: undefined, softLanding: true, softLeaving: true }
)

const emit = defineEmits<{
  /** The value was released on a place that accepts it. */
  drop: [destination: Destination, value: Value]
}>()

const { forwardRef, currentElement } = useForwardExpose()
let cancel: (() => void) | undefined

/**
 * Follows a press that may become a drag.
 */
function press(event: PointerEvent): void {
  if (props.disabled) {
    return
  }

  const value = props.value
  cancel?.()
  cancel = startDrag(event, {
    source: currentElement.value,
    count: props.count,
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only `vue-tsc` sees the generic type
    accepts: (destination) => props.accepts?.(destination as Destination, value) ?? true,
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only `vue-tsc` sees the generic type
    drop: (destination) => emit('drop', destination as Destination, value),
    softLanding: props.softLanding,
    softLeaving: props.softLeaving
  })
}

/**
 * Keeps the browser from dragging a link or an image inside the block on its own.
 */
function preventNativeDrag(event: DragEvent): void {
  if (!props.disabled) {
    event.preventDefault()
  }
}

onBeforeUnmount(() => cancel?.())
</script>

<template>
  <Primitive
    :ref="forwardRef"
    :as="props.as"
    :as-child="props.asChild"
    data-draggable
    :class="cn(!props.disabled && 'select-none', props.class)"
    @pointerdown="press"
    @dragstart="preventNativeDrag"
  >
    <slot />
  </Primitive>
</template>
