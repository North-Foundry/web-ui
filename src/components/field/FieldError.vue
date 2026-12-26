<script setup lang="ts">
/**
 * A field's validation error, announced as an alert. It shows its slot, or the messages in
 * `errors`, as one line or a list, and renders nothing when there is neither.
 */
import { type HTMLAttributes, computed, useSlots } from 'vue'

import { cn } from '../../lib/utils'
import {
  type FieldErrorItem,
  fieldErrorClasses,
  fieldErrorListClasses,
  fieldErrorMessages
} from './FieldError'

const props = defineProps<{
  errors?: readonly FieldErrorItem[],
  class?: HTMLAttributes['class']
}>()

const slots = useSlots()
const messages = computed(() => fieldErrorMessages(props.errors))
</script>

<template>
  <div
    v-if="slots.default || messages.length > 0"
    role="alert"
    data-slot="field-error"
    :class="cn(fieldErrorClasses, props.class)"
  >
    <slot v-if="slots.default" />
    <template v-else-if="messages.length === 1">{{ messages[0] }}</template>
    <ul
      v-else
      :class="fieldErrorListClasses"
    >
      <li
        v-for="message in messages"
        :key="message"
      >
        {{ message }}
      </li>
    </ul>
  </div>
</template>
