<script setup lang="ts">
/**
 * Why there is nothing here, or how to change that.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { emptyDescriptionClasses } from './EmptyDescription'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="empty-description"
    :class="cn(emptyDescriptionClasses, props.class)"
  >
    <slot />
  </div>
</template>
