<script setup lang="ts">
/**
 * A line that says more about a step, below its title.
 */
import { reactiveOmit } from '@vueuse/core';
import type { StepperDescriptionProps } from 'reka-ui';
import { StepperDescription } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { stepperDescriptionClasses } from './StepperDescription';

const props = withDefaults(
  defineProps<StepperDescriptionProps & { class?: HTMLAttributes['class'] }>(),
  { as: 'span' },
);

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <StepperDescription
    data-slot="stepper-description"
    v-bind="delegatedProps"
    :class="cn(stepperDescriptionClasses, props.class)"
  >
    <slot />
  </StepperDescription>
</template>
