<script setup lang="ts">
/**
 * The mark of a step: its number, or a tick once it is done. The slot replaces both, and gets the
 * number and the state.
 */
import { Check } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { StepperIndicatorProps } from 'reka-ui'
import { injectStepperItemContext, StepperIndicator, useForwardProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { stepperIndicatorClasses } from './StepperIndicator'

const props = defineProps<StepperIndicatorProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
const forwarded = useForwardProps(delegatedProps)

const { step, state } = injectStepperItemContext()
</script>

<template>
  <StepperIndicator
    data-slot="stepper-indicator"
    v-bind="forwarded"
    :class="cn(stepperIndicatorClasses, props.class)"
  >
    <slot
      :step="step"
      :state="state"
    >
      <Check
        v-if="state === 'completed'"
        aria-hidden="true"
      />
      <template v-else>{{ step }}</template>
    </slot>
  </StepperIndicator>
</template>
