<script setup lang="ts">
/**
 * One choice of a native select.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { nativeSelectOptionClasses } from './NativeSelectOption'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <option
    data-slot="native-select-option"
    :class="cn(nativeSelectOptionClasses, props.class)"
  >
    <slot />
  </option>
</template>
