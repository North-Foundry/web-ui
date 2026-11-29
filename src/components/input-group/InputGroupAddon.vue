<script setup lang="ts">
/**
 * Content placed around the group's control. Clicking it, outside its buttons, focuses the
 * control.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type InputGroupAddonVariants, inputGroupAddonVariants } from './InputGroupAddon';

const props = withDefaults(
  defineProps<{
    align?: InputGroupAddonVariants['align'];
    class?: HTMLAttributes['class'];
  }>(),
  { align: 'inline-start' },
);

/**
 * Focuses the group's control when the click lands on passive content, such as an icon or a unit;
 * buttons and links inside the addon keep the focus they take.
 */
function focusControl(event: MouseEvent): void {
  const target = event.target as HTMLElement | null;
  const currentTarget = event.currentTarget as HTMLElement | null;

  if (target?.closest('button, a[href], [role="button"]')) {
    return;
  }

  currentTarget?.parentElement
    ?.querySelector<HTMLElement>('[data-slot="input-group-control"]')
    ?.focus();
}
</script>

<template>
  <div
    role="group"
    data-slot="input-group-addon"
    :data-align="props.align"
    :class="cn(inputGroupAddonVariants({ align: props.align }), props.class)"
    @click="focusControl"
  >
    <slot />
  </div>
</template>
