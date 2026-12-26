<script setup lang="ts">
/**
 * What the empty state says first: what is missing, or what is going on.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { emptyTitleClasses } from './EmptyTitle'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="empty-title"
    :class="cn(emptyTitleClasses, props.class)"
  >
    <slot />
  </div>
</template>
