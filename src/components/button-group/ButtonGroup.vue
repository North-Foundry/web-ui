<script setup lang="ts">
/**
 * Joins related buttons, and the fields that go with them, into one control. Name it with
 * `aria-label` or `aria-labelledby`.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type ButtonGroupVariants, buttonGroupVariants } from './ButtonGroup';

interface Props {
  orientation?: ButtonGroupVariants['orientation'];
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  orientation: 'horizontal',
});
</script>

<template>
  <div
    data-slot="button-group"
    role="group"
    :data-orientation="orientation"
    :class="cn(buttonGroupVariants({ orientation }), props.class)"
  >
    <slot />
  </div>
</template>
