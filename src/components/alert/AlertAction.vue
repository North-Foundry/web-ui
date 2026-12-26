<script setup lang="ts">
/**
 * What can be done about the alert, such as a small button to retry or dismiss it.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { alertActionClasses } from './AlertAction'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="alert-action"
    :class="cn(alertActionClasses, props.class)"
  >
    <slot />
  </div>
</template>
