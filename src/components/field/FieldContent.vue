<script setup lang="ts">
/**
 * Keeps a label and its description together next to a control in a horizontal field.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { fieldContentClasses } from './FieldContent'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="field-content"
    :class="cn(fieldContentClasses, props.class)"
  >
    <slot />
  </div>
</template>
