<script setup lang="ts">
/**
 * The item's name.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { itemTitleClasses } from './ItemTitle'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="item-title"
    :class="cn(itemTitleClasses, props.class)"
  >
    <slot />
  </div>
</template>
