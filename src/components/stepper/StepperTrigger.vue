<script setup lang="ts">
/**
 * The button that goes to its step, named by the step's title and description. Arrow keys move
 * between the buttons.
 */
import { reactiveOmit } from '@vueuse/core';
import type { StepperTriggerProps } from 'reka-ui';
import {
  injectStepperItemContext,
  injectStepperRootContext,
  StepperTrigger,
  useForwardProps,
} from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { stepperTriggerClasses } from './StepperTrigger';

const props = defineProps<StepperTriggerProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
const forwarded = useForwardProps(delegatedProps);

const stepper = injectStepperRootContext();
const item = injectStepperItemContext();

/**
 * Goes to the step on a click that no pointer made, as screen readers and voice control send: Reka
 * listens only to the pointer and the keyboard.
 */
function onClick(event: MouseEvent): void {
  if (event.detail === 0 && item.isFocusable.value) {
    stepper.changeModelValue(item.step.value);
  }
}
</script>

<template>
  <StepperTrigger
    data-slot="stepper-trigger"
    v-bind="forwarded"
    :class="cn(stepperTriggerClasses, props.class)"
    @click="onClick"
  >
    <slot />
  </StepperTrigger>
</template>
