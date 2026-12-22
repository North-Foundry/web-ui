<script setup lang="ts">
/**
 * The button that raises the value by one step; held down, it repeats. It sits at the input's
 * right edge and shows a plus unless given its own content. Windows XP and Vista stack both buttons
 * at the right edge as Windows' up-down control.
 */
import { reactiveOmit } from '@vueuse/core';
import { Plus } from '@lucide/vue';
import type { NumberFieldIncrementProps } from 'reka-ui';
import { NumberFieldIncrement, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { numberFieldClasses } from './NumberField';

const props = defineProps<NumberFieldIncrementProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <NumberFieldIncrement
    data-slot="number-field-increment"
    v-bind="forwarded"
    :class="cn(numberFieldClasses.button, numberFieldClasses.increment, props.class)"
  >
    <slot>
      <Plus />
    </slot>
  </NumberFieldIncrement>
</template>
