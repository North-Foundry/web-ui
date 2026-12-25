<script setup lang="ts">
/**
 * The panel of a submenu, teleported to `body` beside its sub-trigger. Like the menu panel, it
 * wraps itself in the trigger's scheme class, so a submenu of a paper menu is paper too.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DropdownMenuSubContentEmits, DropdownMenuSubContentProps } from 'reka-ui';
import {
  DropdownMenuPortal,
  DropdownMenuSubContent,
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

const props = defineProps<DropdownMenuSubContentProps & { class?: HTMLAttributes['class'] }>();
const emits = defineEmits<DropdownMenuSubContentEmits>();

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
      <DropdownMenuSubContent
        data-slot="dropdown-menu-sub-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(dropdownMenuContentClasses, props.class)"
      >
        <slot />
      </DropdownMenuSubContent>
    </div>
  </DropdownMenuPortal>
</template>
