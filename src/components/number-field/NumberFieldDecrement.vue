<script setup lang="ts">
/**
 * The button that lowers the value by one step; held down, it repeats. It sits at the input's
 * left edge and shows a minus unless given its own content. Windows XP and Vista stack both buttons
 * at the right edge as Windows' up-down control.
 */
import { reactiveOmit } from '@vueuse/core';
import { Minus } from '@lucide/vue';
import type { NumberFieldDecrementProps } from 'reka-ui';
import { NumberFieldDecrement, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { numberFieldClasses } from './NumberField';

const props = defineProps<NumberFieldDecrementProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <NumberFieldDecrement
    data-slot="number-field-decrement"
    v-bind="forwarded"
    :class="cn(numberFieldClasses.button, numberFieldClasses.decrement, props.class)"
  >
    <slot>
      <Minus />
    </slot>
  </NumberFieldDecrement>
</template>
