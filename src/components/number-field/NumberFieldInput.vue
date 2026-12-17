<script setup lang="ts">
/**
 * The number field's text box, styled as the theme's input. It shows the value in the root's
 * format, and the arrow keys, Page Up and Down, Home and End step it.
 */
import { reactiveOmit } from '@vueuse/core';
import type { NumberFieldInputProps } from 'reka-ui';
import { NumberFieldInput, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { inputClasses } from '../input/Input';
import { numberFieldClasses } from './NumberField';

const props = defineProps<NumberFieldInputProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <NumberFieldInput
    data-slot="number-field-input"
    v-bind="forwarded"
    :class="cn(inputClasses, numberFieldClasses.input, props.class)"
  />
</template>
