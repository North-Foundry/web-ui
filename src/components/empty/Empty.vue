<script setup lang="ts">
/**
 * What stands where content would be: nothing yet, nothing found, still loading or failed to load.
 * Give it `role="status"` while loading and `role="alert"` for a failure, so that it is announced.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type EmptyVariants, emptyVariants } from './Empty';

interface Props {
  variant?: EmptyVariants['variant'];
  size?: EmptyVariants['size'];
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'default',
});
</script>

<template>
  <div
    data-slot="empty"
    :data-variant="variant"
    :data-size="size"
    :class="cn(emptyVariants({ variant, size }), props.class)"
  >
    <slot />
  </div>
</template>
