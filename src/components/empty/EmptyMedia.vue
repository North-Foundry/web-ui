<script setup lang="ts">
/**
 * What stands above the title: any element, an icon or a spinner on a tile with `icon`, or the same
 * tile for a failure with `destructive`.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { type EmptyMediaVariants, emptyMediaVariants } from './EmptyMedia'

interface Props {
  variant?: EmptyMediaVariants['variant'],
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default'
})
</script>

<template>
  <div
    data-slot="empty-media"
    :data-variant="variant"
    :class="cn(emptyMediaVariants({ variant }), props.class)"
  >
    <slot />
  </div>
</template>
