<script setup lang="ts">
/**
 * The alert's explanation; it can stand without a title.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { alertDescriptionClasses } from './AlertDescription'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="alert-description"
    :class="cn(alertDescriptionClasses, props.class)"
  >
    <slot />
  </div>
</template>
