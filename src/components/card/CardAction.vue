<script setup lang="ts">
/**
 * What can be done with the whole card, or its state, at the end of the header.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { cardActionClasses } from './CardAction'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="card-action"
    :class="cn(cardActionClasses, props.class)"
  >
    <slot />
  </div>
</template>
