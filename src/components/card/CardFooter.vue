<script setup lang="ts">
/**
 * The card's buttons, or a closing note, on a line of their own across its foot.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { cardFooterClasses } from './CardFooter'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="card-footer"
    :class="cn(cardFooterClasses, props.class)"
  >
    <slot />
  </div>
</template>
