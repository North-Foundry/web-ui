<script setup lang="ts">
/**
 * The root of a number field: holds the value, its range, step and format, and pairs the input
 * with its buttons. Bind the value with `v-model`; `null` means empty.
 *
 * Each theme places the buttons its own way; `variant="joined"` asks for a minus button, the value
 * and a plus button side by side in all of them.
 */
import { reactiveOmit } from '@vueuse/core';
import type { NumberFieldRootEmits, NumberFieldRootProps } from 'reka-ui';
import { NumberFieldRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { computed, shallowRef } from 'vue';

import { cn } from '../../lib/utils';
import {
  type NumberFieldVariant,
  numberFieldClasses,
  provideNumberFieldSettings,
} from './NumberField';

const props = withDefaults(
  defineProps<
    NumberFieldRootProps & { class?: HTMLAttributes['class']; variant?: NumberFieldVariant }
  >(),
  /* Left out it is on, as in reka-ui, instead of the `false` Vue gives an absent boolean. */
  { stepSnapping: undefined, variant: 'default' },
);
const emits = defineEmits<NumberFieldRootEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'variant');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

provideNumberFieldSettings({
  numpad: shallowRef(),
  props,
  variant: computed(() => props.variant),
});
</script>

<template>
  <NumberFieldRoot
    v-slot="slotProps"
    data-slot="number-field"
    :data-variant="variant"
    v-bind="forwarded"
    :class="cn(numberFieldClasses.root, props.class)"
  >
    <slot v-bind="slotProps" />
  </NumberFieldRoot>
</template>
