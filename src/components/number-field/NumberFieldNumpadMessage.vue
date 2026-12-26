<script setup lang="ts">
/**
 * The room in a numpad's panel for what the page has to say about an error. It grows as the error
 * comes and shrinks as it goes.
 */
import { cn } from '../../lib/utils'
import type { NumberFieldNumpadError } from './NumberFieldNumpad'
import {
  type NumberFieldNumpadMessagePlacement,
  numberFieldNumpadMessageClasses as classes,
  numberFieldNumpadMessagePlacements as placements
} from './NumberFieldNumpadMessage'

defineProps<{
  error?: NumberFieldNumpadError,
  id: string,
  placement: NumberFieldNumpadMessagePlacement
}>()

/** Whether the error takes room, also while it comes and goes. */
const hasRoom = defineModel<boolean>('hasRoom', { default: false })

defineSlots<{ default: (error: NumberFieldNumpadError) => unknown }>()
</script>

<template>
  <Transition
    :enter-active-class="classes.moving"
    :enter-from-class="classes.closed"
    :enter-to-class="classes.opened"
    :leave-active-class="classes.moving"
    :leave-from-class="classes.opened"
    :leave-to-class="classes.closed"
    @before-enter="hasRoom = true"
    @after-leave="hasRoom = false"
  >
    <div
      v-if="error"
      :id="id"
      :class="cn(classes.root, placements[placement].root)"
    >
      <div :class="classes.clip">
        <div :class="cn('empty:hidden', placements[placement].content)">
          <slot v-bind="error" />
        </div>
      </div>
    </div>
  </Transition>
</template>
