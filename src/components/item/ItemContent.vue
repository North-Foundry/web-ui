<script setup lang="ts">
/**
 * The item's text, its title and description, in the room the media and actions leave.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { itemContentClasses } from './ItemContent'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="item-content"
    :class="cn(itemContentClasses, props.class)"
  >
    <slot />
  </div>
</template>
