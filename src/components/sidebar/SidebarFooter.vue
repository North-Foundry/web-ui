<script setup lang="ts">
/**
 * The bottom of the sidebar, which stays in view while the content scrolls.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarFooterClasses } from './SidebarFooter'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="sidebar-footer"
    data-sidebar="footer"
    :class="cn(sidebarFooterClasses, props.class)"
  >
    <slot />
  </div>
</template>
