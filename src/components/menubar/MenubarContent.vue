<script setup lang="ts">
/**
 * A menu's floating panel, teleported to `body`. It wraps itself in the title's scheme class, so a
 * menu opened from a `.paper` band opens a paper panel.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarContentEmits, MenubarContentProps } from 'reka-ui';
import { MenubarContent, MenubarPortal, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { useExposedLayer } from '../../lib/layer';
import { cn } from '../../lib/utils';
import { menubarContentClasses } from './MenubarContent';
import { useMenubarScheme } from './useMenubarScheme';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<MenubarContentProps & { class?: HTMLAttributes['class'] }>(),
  {
    align: 'start',
    alignOffset: -4,
    sideOffset: 8,
  },
);
const emits = defineEmits<MenubarContentEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

const scheme = useMenubarScheme();
const layer = useExposedLayer();
</script>

<template>
  <MenubarPortal>
    <div ref="layer" :class="scheme" class="contents">
      <MenubarContent
        data-slot="menubar-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(menubarContentClasses, props.class)"
      >
        <slot />
      </MenubarContent>
    </div>
  </MenubarPortal>
</template>
