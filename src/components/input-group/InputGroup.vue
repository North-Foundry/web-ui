<script setup lang="ts">
/**
 * A field that combines an input or textarea with addons such as icons, text and buttons.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { inputGroupClasses } from './InputGroup'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="input-group"
    role="group"
    :class="cn(inputGroupClasses, props.class)"
  >
    <slot />
  </div>
</template>
