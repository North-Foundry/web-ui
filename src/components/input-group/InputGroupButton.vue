<script setup lang="ts">
/**
 * A compact button inside the group, such as send, clear or copy.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { Button, type ButtonVariants } from '../button';
import { type InputGroupButtonVariants, inputGroupButtonVariants } from './InputGroupButton';

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariants['variant'];
    size?: InputGroupButtonVariants['size'];
    class?: HTMLAttributes['class'];
  }>(),
  { variant: 'ghost', size: 'xs' },
);
</script>

<template>
  <Button
    :data-size="props.size"
    :variant="props.variant"
    :class="cn(inputGroupButtonVariants({ size: props.size }), props.class)"
  >
    <slot />
  </Button>
</template>
