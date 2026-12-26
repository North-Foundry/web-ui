<script setup lang="ts">
/**
 * The button that lowers the value by one step; held down, it repeats. It sits at the input's
 * left edge and shows a minus unless given its own content. Windows XP and Vista stack both buttons
 * at the right edge as Windows' up-down control. In the joined variant it is an outline button.
 */
import { reactiveOmit } from '@vueuse/core';
import { Minus } from '@lucide/vue';
import type { NumberFieldDecrementProps } from 'reka-ui';
import { NumberFieldDecrement, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';

import { cn } from '../../lib/utils';
import {
  injectNumberFieldSettings,
  joinedNumberFieldClasses,
  numberFieldClasses,
} from './NumberField';

const props = defineProps<NumberFieldDecrementProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);

const { variant } = injectNumberFieldSettings();

/** What tells the themes how to draw the button. */
const look = computed(() =>
  variant.value === 'joined'
    ? { 'data-slot': 'button', 'data-variant': 'outline', 'data-size': 'icon' }
    : { 'data-slot': 'number-field-decrement' },
);

const classes = computed(() =>
  variant.value === 'joined'
    ? joinedNumberFieldClasses.button
    : cn(numberFieldClasses.button, numberFieldClasses.decrement),
);
</script>

<template>
  <NumberFieldDecrement
    v-bind="{ ...forwarded, ...look }"
    :class="cn(classes, props.class)"
  >
    <slot>
      <Minus />
    </slot>
  </NumberFieldDecrement>
</template>
