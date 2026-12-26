<script setup lang="ts">
/**
 * The group's multiline control, growing with its text by default.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { Textarea } from '../textarea'
import { inputGroupControlClasses } from './InputGroupControl'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <Textarea
    data-slot="input-group-control"
    :class="cn(inputGroupControlClasses, 'resize-none py-3', props.class)"
  />
</template>
