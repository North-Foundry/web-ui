<script setup lang="ts">
/**
 * One step of the trail: a link to an ancestor page, or the current page.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { breadcrumbItemClasses } from './BreadcrumbItem'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <li
    data-slot="breadcrumb-item"
    :class="cn(breadcrumbItemClasses, props.class)"
  >
    <slot />
  </li>
</template>
