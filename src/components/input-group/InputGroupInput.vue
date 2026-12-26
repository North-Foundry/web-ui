<script setup lang="ts">
/**
 * The group's single-line control.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { Input } from '../input'
import { inputGroupControlClasses } from './InputGroupControl'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <Input
    data-slot="input-group-control"
    :class="cn(inputGroupControlClasses, props.class)"
  />
</template>
