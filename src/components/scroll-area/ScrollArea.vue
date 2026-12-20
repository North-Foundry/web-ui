<script setup lang="ts">
/**
 * A region that scrolls its content behind a thin drawn scroll bar, the same on every browser. The
 * retro themes give it their own scroll bars instead. A vertical bar comes with it; add a
 * horizontal `ScrollBar` inside for content wider than the area.
 */
import { reactiveOmit } from '@vueuse/core';
import type { ScrollAreaRootProps } from 'reka-ui';
import { ScrollAreaCorner, ScrollAreaRoot, ScrollAreaViewport } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { scrollAreaClasses, scrollAreaViewportClasses } from './ScrollArea';
import ScrollBar from './ScrollBar.vue';

const props = defineProps<ScrollAreaRootProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');

/**
 * Lets the viewport scroll vertically only while its content overflows, over reka's permanent
 * `scroll`, so a retro theme's own scroll bar appears only when there is something to scroll.
 */
const viewportStyle = { overflowY: 'auto' } as const;
</script>

<template>
  <ScrollAreaRoot
    data-slot="scroll-area"
    v-bind="delegatedProps"
    :class="cn(scrollAreaClasses, props.class)"
  >
    <ScrollAreaViewport
      data-slot="scroll-area-viewport"
      :class="scrollAreaViewportClasses"
      :style="viewportStyle"
    >
      <slot />
    </ScrollAreaViewport>
    <ScrollBar />
    <ScrollAreaCorner data-slot="scroll-area-corner" />
  </ScrollAreaRoot>
</template>
