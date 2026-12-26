<script setup lang="ts">
/**
 * The box that holds the input and its buttons, which sit over the input's edges, or beside it as a
 * button group in the joined variant.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  injectNumberFieldSettings,
  joinedNumberFieldClasses,
  numberFieldClasses
} from './NumberField'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()

const { variant } = injectNumberFieldSettings()
</script>

<template>
  <div
    v-if="variant === 'joined'"
    data-slot="button-group"
    data-orientation="horizontal"
    :class="cn(joinedNumberFieldClasses.content, props.class)"
  >
    <slot />
  </div>
  <div
    v-else
    data-slot="number-field-content"
    :class="cn(numberFieldClasses.content, props.class)"
  >
    <slot />
  </div>
</template>
