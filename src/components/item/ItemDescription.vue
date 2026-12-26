<script setup lang="ts">
/**
 * A line or two about the item, under its title.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { itemDescriptionClasses } from './ItemDescription'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="item-description"
    :class="cn(itemDescriptionClasses, props.class)"
  >
    <slot />
  </div>
</template>
