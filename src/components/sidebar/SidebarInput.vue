<script setup lang="ts">
/**
 * A field sized for the sidebar, such as a filter of its rows. It is the theme's own input.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { Input } from '../input'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <Input
    data-sidebar="input"
    :class="cn('h-control-sm bg-background shadow-none', props.class)"
  />
</template>
