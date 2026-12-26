<script setup lang="ts">
/**
 * The name of a step, which also says to screen readers when it is done.
 */
import { reactiveOmit } from '@vueuse/core'
import type { StepperTitleProps } from 'reka-ui'
import { injectStepperItemContext, StepperTitle } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { injectStepperSettings } from './Stepper'
import { stepperTitleClasses } from './StepperTitle'

const props = withDefaults(
  defineProps<StepperTitleProps & { class?: HTMLAttributes['class'] }>(),
  { as: 'span' }
)

const delegatedProps = reactiveOmit(props, 'class')

const { state } = injectStepperItemContext()
const { sayCompleted } = injectStepperSettings()
</script>

<template>
  <StepperTitle
    data-slot="stepper-title"
    v-bind="delegatedProps"
    :class="cn(stepperTitleClasses, props.class)"
  >
    <slot />
    <span
      v-if="state === 'completed'"
      class="sr-only"
    >{{ ` ${sayCompleted()}` }}</span>
  </StepperTitle>
</template>
