<script setup lang="ts">
/**
 * A progress bar: how much of a task is done, or a sweeping bar while the amount is unknown.
 * `status` marks a paused or failed task; the Windows Vista theme paints those bars yellow and red.
 */
import { reactiveOmit } from '@vueuse/core'
import type { ProgressRootProps } from 'reka-ui'
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  type ProgressStatus,
  progressClasses,
  progressIndicatorClasses,
  progressStatusText,
  progressValue
} from './Progress'

const props = withDefaults(
  defineProps<
    ProgressRootProps & {
      /** Whether the task runs normally, is paused or has stopped on an error. */
      status?: ProgressStatus,
      class?: HTMLAttributes['class']
    }
  >(),
  { modelValue: 0, status: 'normal' }
)

const delegatedProps = reactiveOmit(props, 'class', 'status', 'getValueText')
const value = computed(() => progressValue(props.modelValue, props.max))

/**
 * The bar's accessible value text: the caller's own when given, otherwise the status and the
 * percentage for a paused or failed bar.
 */
function valueText(modelValue: number | null | undefined, max: number): string | undefined {
  if (props.getValueText) {
    return props.getValueText(modelValue, max)
  }
  return progressStatusText(props.status, modelValue, max)
}
</script>

<template>
  <ProgressRoot
    data-slot="progress"
    v-bind="delegatedProps"
    :data-status="status"
    :get-value-text="valueText"
    :class="cn(progressClasses, props.class)"
    :style="{ '--progress-value': value }"
  >
    <ProgressIndicator
      data-slot="progress-indicator"
      :class="progressIndicatorClasses"
    />
  </ProgressRoot>
</template>
