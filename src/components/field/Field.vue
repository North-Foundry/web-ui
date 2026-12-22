<script setup lang="ts">
/**
 * One field: a label, its control and any description or error, laid out by orientation. Mark it
 * with `data-invalid="true"` or `data-disabled="true"` to colour or dim its text along with the
 * control's own state.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type FieldVariants, fieldVariants } from './Field';

const props = withDefaults(
  defineProps<{
    orientation?: FieldVariants['orientation'];
    class?: HTMLAttributes['class'];
  }>(),
  { orientation: 'vertical' },
);
</script>

<template>
  <div
    role="group"
    data-slot="field"
    :data-orientation="props.orientation"
    :class="cn(fieldVariants({ orientation: props.orientation }), props.class)"
  >
    <slot />
  </div>
</template>
