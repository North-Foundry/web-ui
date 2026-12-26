<script setup lang="ts">
/**
 * The alert's title, a few words that say what happened.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { alertTitleClasses } from './AlertTitle'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="alert-title"
    :class="cn(alertTitleClasses, props.class)"
  >
    <slot />
  </div>
</template>
