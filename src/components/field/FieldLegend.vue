<script setup lang="ts">
/**
 * The field set's caption, read by assistive technology as the name of the whole group.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type FieldLegendVariants, fieldLegendVariants } from './FieldLegend';

const props = withDefaults(
  defineProps<{
    variant?: FieldLegendVariants['variant'];
    class?: HTMLAttributes['class'];
  }>(),
  { variant: 'legend' },
);
</script>

<template>
  <legend
    data-slot="field-legend"
    :data-variant="props.variant"
    :class="cn(fieldLegendVariants({ variant: props.variant }), props.class)"
  >
    <slot />
  </legend>
</template>
