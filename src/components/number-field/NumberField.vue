<script setup lang="ts">
/**
 * The root of a number field: holds the value, its range, step and format, and pairs the input
 * with its buttons. Bind the value with `v-model`; `null` means empty.
 */
import { reactiveOmit } from '@vueuse/core';
import type { NumberFieldRootEmits, NumberFieldRootProps } from 'reka-ui';
import { NumberFieldRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { shallowRef } from 'vue';

import { cn } from '../../lib/utils';
import { numberFieldClasses, provideNumberFieldSettings } from './NumberField';

const props = withDefaults(
  defineProps<NumberFieldRootProps & { class?: HTMLAttributes['class'] }>(),
  /* Left out it is on, as in reka-ui, instead of the `false` Vue gives an absent boolean. */
  { stepSnapping: undefined },
);
const emits = defineEmits<NumberFieldRootEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

provideNumberFieldSettings({ numpad: shallowRef(), props });
</script>

<template>
  <NumberFieldRoot
    v-slot="slotProps"
    data-slot="number-field"
    v-bind="forwarded"
    :class="cn(numberFieldClasses.root, props.class)"
  >
    <slot v-bind="slotProps" />
  </NumberFieldRoot>
</template>
