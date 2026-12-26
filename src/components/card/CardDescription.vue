<script setup lang="ts">
/**
 * What the card is for, or what its state means.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { cardDescriptionClasses } from './CardDescription'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="card-description"
    :class="cn(cardDescriptionClasses, props.class)"
  >
    <slot />
  </div>
</template>
