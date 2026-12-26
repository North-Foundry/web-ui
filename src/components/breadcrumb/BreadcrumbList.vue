<script setup lang="ts">
/**
 * The ordered list holding the breadcrumb's items and separators.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { breadcrumbListClasses } from './BreadcrumbList'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <ol
    data-slot="breadcrumb-list"
    :class="cn(breadcrumbListClasses, props.class)"
  >
    <slot />
  </ol>
</template>
