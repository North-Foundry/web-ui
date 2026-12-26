<script setup lang="ts">
/**
 * What can be done about it: buttons in a row, or any other control. It leaves no gap while it has
 * nothing to show.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { emptyContentClasses } from './EmptyContent'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="empty-content"
    :class="cn(emptyContentClasses, props.class)"
  >
    <slot />
  </div>
</template>
