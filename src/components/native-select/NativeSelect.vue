<script setup lang="ts">
/**
 * The browser's own select in a default or a small size. Attributes go to the select, `class` to
 * the element around it.
 */
import { ChevronDown } from '@lucide/vue'
import { useVModel } from '@vueuse/core'
import type { AcceptableValue } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  nativeSelectClasses,
  nativeSelectIconClasses,
  nativeSelectWrapperClasses
} from './NativeSelect'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    defaultValue?: AcceptableValue,
    modelValue?: AcceptableValue,
    size?: 'sm' | 'default',
    class?: HTMLAttributes['class']
  }>(),
  { size: 'default' }
)

const emits = defineEmits<{
  'update:modelValue': [value: AcceptableValue]
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue ?? ''
})
</script>

<template>
  <div
    data-slot="native-select-wrapper"
    :class="cn(nativeSelectWrapperClasses, props.class)"
  >
    <select
      v-bind="$attrs"
      v-model="modelValue"
      data-slot="native-select"
      :data-size="size"
      :class="nativeSelectClasses"
    >
      <slot />
    </select>
    <ChevronDown
      data-slot="native-select-icon"
      :class="nativeSelectIconClasses"
      aria-hidden="true"
    />
  </div>
</template>
