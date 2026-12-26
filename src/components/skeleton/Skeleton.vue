<script setup lang="ts">
/**
 * The place of a piece of content that is still loading, sized with classes to what will stand
 * there. It says nothing by itself: put `role="status"` and a label on the element around them.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { skeletonClasses } from './Skeleton'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="skeleton"
    aria-hidden="true"
    :class="cn(skeletonClasses, props.class)"
  />
</template>
