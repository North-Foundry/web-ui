<script setup lang="ts">
/**
 * The edge of the sidebar as a wide target that collapses it with a click. It is a shortcut for the
 * pointer, so it stays out of the tab order; keep a `SidebarTrigger` in reach too.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { useSidebar } from './SidebarProvider';
import { sidebarRailClasses } from './SidebarRail';

const props = withDefaults(
  defineProps<{
    /**
     * The strip's accessible name, also shown as its native tooltip.
     */
    label?: string;
    class?: HTMLAttributes['class'];
  }>(),
  { label: 'Toggle sidebar' },
);

const { toggleSidebar } = useSidebar();
</script>

<template>
  <button
    type="button"
    data-slot="sidebar-rail"
    data-sidebar="rail"
    tabindex="-1"
    :aria-label="label"
    :title="label"
    :class="cn(sidebarRailClasses, props.class)"
    @click="toggleSidebar"
  />
</template>
