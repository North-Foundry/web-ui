<script setup lang="ts">
/**
 * Moves one element as it appears and disappears. It is Vue's `Transition` with the effects ready to
 * use, so its child is a single element with `v-if`, `v-show` or a changing `key`.
 *
 * Nothing is clipped: around a `slide` effect, the element's container hides what passes its edge.
 * With reduced motion the element is in its place at once, by the rule in `elements.css`.
 */
import { type MotionEffect, motionClasses } from './Motion'
import { useHalfway } from './useHalfway'

const props = withDefaults(
  defineProps<{
    /** Where the element comes from. */
    enter?: MotionEffect,
    /** Where the element goes to. */
    leave?: MotionEffect,
    /** Whether it also moves when it is there from the start. */
    appear?: boolean
  }>(),
  { enter: 'slide-end', leave: 'slide-end' }
)

const emit = defineEmits<{
  /** The element starts to move, in or out. */
  start: [element: Element],
  /** The element is in its place, or gone, or its movement was interrupted. */
  end: [element: Element]
}>()

defineSlots<{ default?: () => unknown }>()

const { leave: markLeaving, resume, release } = useHalfway()

/**
 * Marks an element that enters, which may be one that was still leaving.
 */
function startEntering(element: Element): void {
  element.setAttribute('data-motion', props.enter)
  resume(element, props.enter)
  emit('start', element)
}

/**
 * Marks an element that leaves with the effect in use now.
 */
function startLeaving(element: Element): void {
  element.setAttribute('data-motion', props.leave)
  markLeaving(element)
  emit('start', element)
}

/**
 * Clears the mark of an element that no longer moves.
 */
function end(element: Element): void {
  element.removeAttribute('data-motion')
  emit('end', element)
}

/**
 * Forgets an element that has left, or that stays after all.
 */
function endLeaving(element: Element): void {
  markLeaving(null)
  end(element)
}
</script>

<template>
  <Transition
    :appear="appear"
    :enter-active-class="motionClasses.enterActive"
    :enter-from-class="motionClasses.away"
    :leave-active-class="motionClasses.leaveActive"
    :leave-to-class="motionClasses.away"
    @before-enter="startEntering"
    @enter="release"
    @after-enter="end"
    @enter-cancelled="end"
    @before-leave="startLeaving"
    @after-leave="endLeaving"
    @leave-cancelled="endLeaving"
  >
    <slot />
  </Transition>
</template>
