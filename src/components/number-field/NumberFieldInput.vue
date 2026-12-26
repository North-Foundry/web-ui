<script setup lang="ts">
/**
 * The number field's text box, styled as the theme's input. It shows the value in the root's
 * format, and the arrow keys, Page Up and Down, Home and End step it. With a numpad in the field,
 * the device's on-screen keyboard stays away so that there is only one. Where the value only moves
 * by steps, typing, pasting and deleting do nothing. It is not marked read-only then, since screen
 * readers would say so of a value that the keys do change.
 */
import { reactiveOmit } from '@vueuse/core';
import type { NumberFieldInputProps } from 'reka-ui';
import { injectNumberFieldRootContext, NumberFieldInput, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';

import { cn } from '../../lib/utils';
import { inputClasses } from '../input/Input';
import {
  injectNumberFieldSettings,
  joinedNumberFieldClasses,
  numberFieldClasses,
  stepsOnlyInputClasses,
} from './NumberField';

const props = defineProps<NumberFieldInputProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);

const { numpad, stepsOnly, variant } = injectNumberFieldSettings();
const { textValue } = injectNumberFieldRootContext();

/** The attributes a numpad adds, left out while they do not apply so the field's own ones stay. */
const numpadAttributes = computed(() => {
  const handle = stepsOnly.value ? undefined : numpad.value;
  return {
    ...(handle && { 'aria-keyshortcuts': 'Alt+ArrowDown' }),
    ...(handle?.replacesKeyboard.value && { inputmode: 'none' as const }),
    ...(handle?.invalid.value && { 'aria-invalid': true }),
  };
});

/**
 * Refuses an edit before it happens.
 */
function refuseEdit(event: Event): void {
  event.preventDefault();
}

/**
 * Puts the value back after an edit that could not be refused. It runs while the event is captured,
 * so reka-ui reads the value already restored. An input method's text is left until it is done:
 * changed under it, the browser would never say it ended and the keys would stop stepping.
 */
function undoEdit(event: Event): void {
  if (!(event as InputEvent).isComposing) {
    (event.target as HTMLInputElement).value = textValue.value;
  }
}

/**
 * Drops what an input method wrote, by way of an ordinary edit that is then undone.
 */
function undoComposition(event: Event): void {
  event.target?.dispatchEvent(new Event('input', { bubbles: true }));
}

/** What keeps the value from being typed, on-screen keyboard included. */
const stepsOnlyAttributes = computed(() =>
  stepsOnly.value
    ? {
        inputmode: 'none' as const,
        onBeforeinput: refuseEdit,
        onCompositionend: undoComposition,
        onInputCapture: undoEdit,
      }
    : {},
);
</script>

<template>
  <NumberFieldInput
    :data-slot="variant === 'joined' ? 'input' : 'number-field-input'"
    v-bind="{ ...forwarded, ...numpadAttributes, ...stepsOnlyAttributes }"
    :class="cn(
      inputClasses,
      variant === 'joined' ? joinedNumberFieldClasses.input : numberFieldClasses.input,
      stepsOnly && stepsOnlyInputClasses,
      props.class,
    )"
  />
</template>
