<script setup lang="ts">
/**
 * Helper text for a field or a field set. Link it to the control with `aria-describedby`.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { fieldDescriptionClasses } from './FieldDescription'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <p
    data-slot="field-description"
    :class="cn(fieldDescriptionClasses, props.class)"
  >
    <slot />
  </p>
</template>
