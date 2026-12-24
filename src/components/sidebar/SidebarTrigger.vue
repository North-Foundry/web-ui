<script setup lang="ts">
/**
 * A button that opens and collapses the sidebar, or its drawer on a small screen. It is the theme's
 * own ghost button, and its icon can be replaced through the slot.
 */
import { PanelLeft } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';

import { Button } from '../button';
import { useSidebar } from './SidebarProvider';

const props = withDefaults(
  defineProps<{
    /**
     * The button's accessible name.
     */
    label?: string;
    class?: HTMLAttributes['class'];
  }>(),
  { label: 'Toggle sidebar' },
);

const { toggleSidebar } = useSidebar();
</script>

<template>
  <Button
    data-sidebar="trigger"
    type="button"
    variant="ghost"
    size="icon-sm"
    :aria-label="label"
    :class="props.class"
    @click="toggleSidebar"
  >
    <slot>
      <PanelLeft aria-hidden="true" />
    </slot>
  </Button>
</template>
