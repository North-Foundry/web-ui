<script setup lang="ts">
/**
 * A small button beside the name of a group, such as one to add a row. The icon rail
 * hides it. It is the theme's own ghost button.
 */
import type { PrimitiveProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { Button } from '../button';
import { sidebarGroupActionClasses } from './SidebarGroupAction';

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'button',
});
</script>

<template>
  <Button
    data-sidebar="group-action"
    variant="ghost"
    size="icon-xs"
    :as="as"
    :as-child="asChild"
    :class="cn(sidebarGroupActionClasses, props.class)"
  >
    <slot />
  </Button>
</template>
