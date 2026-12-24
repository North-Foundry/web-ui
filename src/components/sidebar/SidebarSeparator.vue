<script setup lang="ts">
/**
 * A line between two groups, indented like their rows.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { Separator } from '../separator';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <Separator
    data-sidebar="separator"
    :class="cn('mx-2 w-auto! bg-sidebar-border', props.class)"
  />
</template>
