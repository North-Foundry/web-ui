<script setup lang="ts">
/**
 * Stacks fields, field sets and separators, and gives responsive fields the width they measure.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { fieldGroupClasses } from './FieldGroup'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="field-group"
    :class="cn(fieldGroupClasses, props.class)"
  >
    <slot />
  </div>
</template>
