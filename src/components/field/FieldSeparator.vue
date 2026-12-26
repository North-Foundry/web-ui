<script setup lang="ts">
/**
 * A rule between fields or groups, with an optional caption such as "or" set in its middle.
 */
import { type HTMLAttributes, useSlots } from 'vue'

import { cn } from '../../lib/utils'
import {
  fieldSeparatorClasses,
  fieldSeparatorContentClasses,
  fieldSeparatorLineClasses
} from './FieldSeparator'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()

const slots = useSlots()
</script>

<template>
  <div
    data-slot="field-separator"
    :data-content="Boolean(slots.default)"
    :class="cn(fieldSeparatorClasses, props.class)"
  >
    <div
      data-slot="field-separator-line"
      aria-hidden="true"
      :class="fieldSeparatorLineClasses"
    />
    <span
      v-if="slots.default"
      data-slot="field-separator-content"
      :class="fieldSeparatorContentClasses"
    >
      <slot />
    </span>
  </div>
</template>
