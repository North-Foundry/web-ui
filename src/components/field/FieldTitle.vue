<script setup lang="ts">
/**
 * A caption styled like a field label, for content that is not a single labelled control, such as
 * the heading of a choice card.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { fieldTitleClasses } from './FieldTitle'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="field-label"
    :class="cn(fieldTitleClasses, props.class)"
  >
    <slot />
  </div>
</template>
