<script setup lang="ts">
/**
 * The mark between two steps, hidden from assistive technology. Defaults to a chevron; pass
 * content in the slot to replace it.
 */
import { ChevronRight } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <li
    data-slot="breadcrumb-separator"
    role="presentation"
    aria-hidden="true"
    :class="cn('[&>svg]:size-3.5', props.class)"
  >
    <slot>
      <ChevronRight />
    </slot>
  </li>
</template>
