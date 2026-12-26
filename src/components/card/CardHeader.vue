<script setup lang="ts">
/**
 * The title and the description, with an action beside them when there is one.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { cardHeaderClasses } from './CardHeader'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="card-header"
    :class="cn(cardHeaderClasses, props.class)"
  >
    <slot />
  </div>
</template>
