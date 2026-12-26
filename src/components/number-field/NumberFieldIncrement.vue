<script setup lang="ts">
/**
 * The button that raises the value by one step; held down, it repeats. It sits at the input's
 * right edge and shows a plus unless given its own content. Windows XP and Vista stack both buttons
 * at the right edge as Windows' up-down control. In the joined variant it is an outline button.
 */
import { reactiveOmit } from '@vueuse/core';
import { Plus } from '@lucide/vue';
import type { NumberFieldIncrementProps } from 'reka-ui';
import { NumberFieldIncrement, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';

import { cn } from '../../lib/utils';
import {
  injectNumberFieldSettings,
  joinedNumberFieldClasses,
  numberFieldClasses,
} from './NumberField';

const props = defineProps<NumberFieldIncrementProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);

const { variant } = injectNumberFieldSettings();

/** What tells the themes how to draw the button. */
const look = computed(() =>
  variant.value === 'joined'
    ? { 'data-slot': 'button', 'data-variant': 'outline', 'data-size': 'icon' }
    : { 'data-slot': 'number-field-increment' },
);

const classes = computed(() =>
  variant.value === 'joined'
    ? joinedNumberFieldClasses.button
    : cn(numberFieldClasses.button, numberFieldClasses.increment),
);
</script>

<template>
  <NumberFieldIncrement
    v-bind="{ ...forwarded, ...look }"
    :class="cn(classes, props.class)"
  >
    <slot>
      <Plus />
    </slot>
  </NumberFieldIncrement>
</template>
