<script setup lang="ts">
/**
 * A menu's title in the bar, which opens it.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarTriggerProps } from 'reka-ui';
import { MenubarTrigger, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { menubarTriggerClasses } from './MenubarTrigger';

const props = defineProps<MenubarTriggerProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <MenubarTrigger
    data-slot="menubar-trigger"
    v-bind="forwarded"
    :class="cn(menubarTriggerClasses, props.class)"
  >
    <slot />
  </MenubarTrigger>
</template>
