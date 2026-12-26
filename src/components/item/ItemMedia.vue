<script setup lang="ts">
/**
 * What stands before the item's text: a bare icon or any element, an icon on a tile with `icon`, or
 * a picture cropped to a square with `image`.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { type ItemMediaVariants, itemMediaVariants } from './ItemMedia'

interface Props {
  variant?: ItemMediaVariants['variant'],
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default'
})
</script>

<template>
  <div
    data-slot="item-media"
    :data-variant="variant"
    :class="cn(itemMediaVariants({ variant }), props.class)"
  >
    <slot />
  </div>
</template>
