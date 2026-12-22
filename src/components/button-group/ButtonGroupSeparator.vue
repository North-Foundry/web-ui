<script setup lang="ts">
/**
 * A line between two controls of a button group, for variants with no border of their own. It
 * runs across the group: vertical, the default, in a horizontal group.
 */
import type { SeparatorProps } from 'reka-ui';
import { Separator } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { buttonGroupSeparatorClasses } from './ButtonGroupSeparator';

const props = withDefaults(
  defineProps<SeparatorProps & { class?: HTMLAttributes['class'] }>(),
  { orientation: 'vertical' },
);
</script>

<template>
  <Separator
    data-slot="button-group-separator"
    :orientation="orientation"
    :decorative="decorative"
    :as="as"
    :as-child="asChild"
    :class="cn(buttonGroupSeparatorClasses, props.class)"
  />
</template>
