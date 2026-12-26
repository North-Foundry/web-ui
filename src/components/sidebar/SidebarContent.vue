<script setup lang="ts">
/**
 * The groups of the sidebar, which scroll between its header and its footer.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarContentClasses } from './SidebarContent'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="sidebar-content"
    data-sidebar="content"
    :class="cn(sidebarContentClasses, props.class)"
  >
    <slot />
  </div>
</template>
