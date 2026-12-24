<script setup lang="ts">
/**
 * A message that stays in the page, beside what it is about. A destructive one interrupts screen
 * readers when it appears and any other waits its turn; pass `role` to choose. The variant is also
 * on `data-variant`, where the themes find it.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type AlertVariants, alertVariants } from './Alert';

interface Props {
  variant?: AlertVariants['variant'];
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
});
</script>

<template>
  <div
    data-slot="alert"
    :data-variant="variant"
    :role="variant === 'destructive' ? 'alert' : 'status'"
    :class="cn(alertVariants({ variant }), props.class)"
  >
    <slot />
  </div>
</template>
