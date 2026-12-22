<script setup lang="ts">
/**
 * A line between blocks of content or, vertical, between items in a row. It is decorative unless
 * told otherwise: with `:decorative="false"` assistive technology announces it as a separator.
 */
import type { SeparatorProps } from 'reka-ui';
import { Separator } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { separatorClasses } from './Separator';

const props = withDefaults(
  defineProps<SeparatorProps & { class?: HTMLAttributes['class'] }>(),
  { orientation: 'horizontal', decorative: true },
);
</script>

<template>
  <Separator
    data-slot="separator"
    :orientation="orientation"
    :decorative="decorative"
    :as="as"
    :as-child="asChild"
    :class="cn(separatorClasses, props.class)"
  />
</template>
