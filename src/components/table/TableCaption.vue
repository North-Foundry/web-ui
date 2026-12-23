<script setup lang="ts">
/**
 * The table's name, read before its content. It must come first in the table; give it `sr-only`
 * when a heading nearby already shows the same words.
 */
import { type HTMLAttributes, useId } from 'vue';

import { cn } from '../../lib/utils';
import { tableCaptionClasses } from './TableCaption';

const props = defineProps<{ class?: HTMLAttributes['class']; id?: string }>();

const fallbackId = useId();
</script>

<template>
  <caption
    :id="props.id ?? fallbackId"
    data-slot="table-caption"
    :class="cn(tableCaptionClasses, props.class)"
  >
    <slot />
  </caption>
</template>
