<script setup lang="ts">
/**
 * One step, numbered from 1. It is done when the current step is past it, or when `completed` says
 * so.
 */
import { reactiveOmit } from '@vueuse/core';
import type { StepperItemProps } from 'reka-ui';
import { StepperItem } from 'reka-ui';
import { type HTMLAttributes, onBeforeUnmount } from 'vue';

import { cn } from '../../lib/utils';
import { injectStepperSettings } from './Stepper';
import { stepperItemClasses } from './StepperItem';

const props = defineProps<StepperItemProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const { addStep } = injectStepperSettings();
onBeforeUnmount(addStep(() => ({ step: props.step, disabled: props.disabled })));
</script>

<template>
  <StepperItem
    v-slot="slotProps"
    data-slot="stepper-item"
    v-bind="delegatedProps"
    :class="cn(stepperItemClasses, props.disabled && 'opacity-50', props.class)"
  >
    <slot v-bind="slotProps" />
  </StepperItem>
</template>
