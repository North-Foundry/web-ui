<script setup lang="ts">
/**
 * What can be done with the item, such as a button to download or remove it.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { itemActionsClasses } from './ItemActions'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="item-actions"
    :class="cn(itemActionsClasses, props.class)"
  >
    <slot />
  </div>
</template>
