<script setup lang="ts">
/**
 * The empty state's media, title and description, as one block.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { emptyHeaderClasses } from './EmptyHeader'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="empty-header"
    :class="cn(emptyHeaderClasses, props.class)"
  >
    <slot />
  </div>
</template>
