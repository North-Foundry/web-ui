<script setup lang="ts">
/**
 * The name of a group. The icon rail folds it away.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { sidebarGroupLabelClasses } from './SidebarGroupLabel';

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
});
</script>

<template>
  <Primitive
    data-slot="sidebar-group-label"
    data-sidebar="group-label"
    :as="as"
    :as-child="asChild"
    :class="cn(sidebarGroupLabelClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
