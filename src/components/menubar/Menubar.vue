<script setup lang="ts">
/**
 * A desktop application's menu bar: a row of menus of which one is open at a time. With one open,
 * moving the pointer over another title, or the left and right arrow keys, switches to it.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarRootEmits, MenubarRootProps } from 'reka-ui';
import { MenubarRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { menubarClasses } from './Menubar';

const props = defineProps<MenubarRootProps & { class?: HTMLAttributes['class'] }>();
const emits = defineEmits<MenubarRootEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <MenubarRoot
    v-slot="slotProps"
    data-slot="menubar"
    v-bind="forwarded"
    :class="cn(menubarClasses, props.class)"
  >
    <slot v-bind="slotProps" />
  </MenubarRoot>
</template>
