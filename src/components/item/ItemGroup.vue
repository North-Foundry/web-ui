<script setup lang="ts">
/**
 * A list of items, announced as one, with a gap that follows their size. `joined` closes the gap:
 * outlined items then form one box, and default items keep only the lines between them.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { provideItemGroup } from './Item'
import { itemGroupVariants } from './ItemGroup'

const props = defineProps<{
  /** Whether the items touch and share the line between them. */
  joined?: boolean,
  class?: HTMLAttributes['class']
}>()

provideItemGroup({
  list: true,
  /** Follows the prop, which can change while the items are on the page. */
  get joined() {
    return props.joined
  }
})
</script>

<template>
  <div
    data-slot="item-group"
    role="list"
    :class="cn(itemGroupVariants({ joined }), props.class)"
  >
    <slot />
  </div>
</template>
