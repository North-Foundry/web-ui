<script setup lang="ts">
/**
 * The panel of a submenu, teleported to `body` beside its sub-trigger. Like the menu's panel, it
 * wraps itself in the title's scheme class, so a submenu of a paper menu is paper too.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarSubContentEmits, MenubarSubContentProps } from 'reka-ui';
import { MenubarPortal, MenubarSubContent, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { useExposedLayer } from '../../lib/layer';
import { cn } from '../../lib/utils';
import { menubarContentClasses } from './MenubarContent';
import { useMenubarScheme } from './useMenubarScheme';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<MenubarSubContentProps & { class?: HTMLAttributes['class'] }>();
const emits = defineEmits<MenubarSubContentEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

const scheme = useMenubarScheme();
const layer = useExposedLayer();
</script>

<template>
  <MenubarPortal>
    <div ref="layer" :class="scheme" class="contents">
      <MenubarSubContent
        data-slot="menubar-sub-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(menubarContentClasses, props.class)"
      >
        <slot />
      </MenubarSubContent>
    </div>
  </MenubarPortal>
</template>
