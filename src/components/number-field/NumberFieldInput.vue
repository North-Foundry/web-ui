<script setup lang="ts">
/**
 * The number field's text box, styled as the theme's input. It shows the value in the root's
 * format, and the arrow keys, Page Up and Down, Home and End step it. With a numpad in the field,
 * the device's on-screen keyboard stays away so that there is only one.
 */
import { reactiveOmit } from '@vueuse/core';
import type { NumberFieldInputProps } from 'reka-ui';
import { NumberFieldInput, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';

import { cn } from '../../lib/utils';
import { inputClasses } from '../input/Input';
import {
  injectNumberFieldSettings,
  joinedNumberFieldClasses,
  numberFieldClasses,
} from './NumberField';

const props = defineProps<NumberFieldInputProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);

const { numpad, variant } = injectNumberFieldSettings();

/** The attributes a numpad adds, left out while they do not apply so the field's own ones stay. */
const numpadAttributes = computed(() => {
  const handle = numpad.value;
  return {
    ...(handle && { 'aria-keyshortcuts': 'Alt+ArrowDown' }),
    ...(handle?.replacesKeyboard.value && { inputmode: 'none' as const }),
    ...(handle?.invalid.value && { 'aria-invalid': true }),
  };
});
</script>

<template>
  <NumberFieldInput
    :data-slot="variant === 'joined' ? 'input' : 'number-field-input'"
    v-bind="{ ...forwarded, ...numpadAttributes }"
    :class="cn(
      inputClasses,
      variant === 'joined' ? joinedNumberFieldClasses.input : numberFieldClasses.input,
      props.class,
    )"
  />
</template>
