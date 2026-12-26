<script setup lang="ts">
/**
 * What the card holds.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { cardContentClasses } from './CardContent'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="card-content"
    :class="cn(cardContentClasses, props.class)"
  >
    <slot />
  </div>
</template>
