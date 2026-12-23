<script setup lang="ts">
/**
 * The line between a step and the next one. The last step hides its own, so every step can have it.
 */
import { reactiveOmit } from '@vueuse/core';
import type { StepperSeparatorProps } from 'reka-ui';
import { StepperSeparator, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { stepperSeparatorClasses } from './StepperSeparator';

const props = defineProps<StepperSeparatorProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <StepperSeparator
    data-slot="stepper-separator"
    v-bind="forwarded"
    :class="cn(stepperSeparatorClasses, props.class)"
  />
</template>
