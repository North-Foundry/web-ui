<script setup lang="ts">
/**
 * The root of a number field: holds the value, its range, step and format, and pairs the input
 * with its buttons. Bind the value with `v-model`; `null` means empty.
 */
import { reactiveOmit } from '@vueuse/core';
import type { NumberFieldRootEmits, NumberFieldRootProps } from 'reka-ui';
import { NumberFieldRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { numberFieldClasses } from './NumberField';

const props = defineProps<NumberFieldRootProps & { class?: HTMLAttributes['class'] }>();
const emits = defineEmits<NumberFieldRootEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);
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
