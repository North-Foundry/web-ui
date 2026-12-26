<script setup lang="ts">
/**
 * Options of a native select under a `label` of their own.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { nativeSelectOptGroupClasses } from './NativeSelectOptGroup'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <optgroup
    data-slot="native-select-optgroup"
    :class="cn(nativeSelectOptGroupClasses, props.class)"
  >
    <slot />
  </optgroup>
</template>
