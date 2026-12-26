<script setup lang="ts">
/**
 * The top of the sidebar, which stays in view while the content scrolls.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarHeaderClasses } from './SidebarHeader'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="sidebar-header"
    data-sidebar="header"
    :class="cn(sidebarHeaderClasses, props.class)"
  >
    <slot />
  </div>
</template>
