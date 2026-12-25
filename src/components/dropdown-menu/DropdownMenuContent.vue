<script setup lang="ts">
/**
 * The floating menu panel, teleported to `body`. It wraps itself in the trigger's scheme class,
 * so a menu opened from a `.paper` band opens a paper panel.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DropdownMenuContentEmits, DropdownMenuContentProps } from 'reka-ui';
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  injectDropdownMenuRootContext,
  useForwardPropsEmits,
} from 'reka-ui';
import { type HTMLAttributes, toValue } from 'vue';

import { useExposedLayer } from '../../lib/layer';
import { useScheme } from '../../lib/scheme';
import { cn } from '../../lib/utils';
import { dropdownMenuContentClasses } from './DropdownMenuContent';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DropdownMenuContentProps & { class?: HTMLAttributes['class'] }>(), {
  sideOffset: 6,
});
const emits = defineEmits<DropdownMenuContentEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

const rootContext = injectDropdownMenuRootContext();
/*
 * The trigger hands its element to the menu's context only once it is mounted, by replacing the
 * context's ref, so the scheme reads the context's current ref each time the menu opens rather
 * than the one present when this panel was set up.
 */
const scheme = useScheme(() => toValue(rootContext.triggerElement), rootContext.open);
const layer = useExposedLayer();
</script>

<template>
  <DropdownMenuPortal>
    <div ref="layer" :class="scheme" class="contents">
      <DropdownMenuContent
        data-slot="dropdown-menu-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(dropdownMenuContentClasses, props.class)"
      >
        <slot />
      </DropdownMenuContent>
    </div>
  </DropdownMenuPortal>
</template>
