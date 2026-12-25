<script setup lang="ts">
/**
 * The floating panel, teleported to `body`. It wraps itself in the trigger's scheme class, so a
 * popover opened from a `.paper` band opens a paper panel.
 */
import { reactiveOmit } from '@vueuse/core';
import type { PopoverContentEmits, PopoverContentProps } from 'reka-ui';
import {
  PopoverContent,
  PopoverPortal,
  injectPopoverRootContext,
  useForwardPropsEmits,
} from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { useExposedLayer } from '../../lib/layer';
import { useScheme } from '../../lib/scheme';
import { cn } from '../../lib/utils';
import { popoverContentClasses } from './PopoverContent';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<PopoverContentProps & { class?: HTMLAttributes['class'] }>(),
  {
    align: 'center',
    sideOffset: 4,
  },
);
const emits = defineEmits<PopoverContentEmits>();

const delegatedProps = reactiveOmit(props, 'class');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

const rootContext = injectPopoverRootContext();
const scheme = useScheme(rootContext.triggerElement, rootContext.open);
const layer = useExposedLayer();
</script>

<template>
  <PopoverPortal>
    <div ref="layer" :class="scheme" class="contents">
      <PopoverContent
        data-slot="popover-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(popoverContentClasses, props.class)"
      >
        <slot />
      </PopoverContent>
    </div>
  </PopoverPortal>
</template>
