<script setup lang="ts">
/**
 * The row that holds the tabs; arrow keys move between them. Tabs that do not fit go on to another
 * row, or with `overflow="scroll"` stay on one that scrolls sideways, also with a vertical wheel over
 * it, with an arrow at each end that hides some.
 */
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { TabsListProps } from 'reka-ui'
import { TabsList } from 'reka-ui'
import { type ComponentPublicInstance, computed, type HTMLAttributes, useTemplateRef } from 'vue'

import { cn } from '../../lib/utils'
import { Button } from '../button'
import { injectTabsSettings } from './Tabs'
import { type TabsListVariants, tabsListVariants, tabsScrollArrowVariants } from './TabsList'
import { useTabsScroll } from './useTabsScroll'

const props = defineProps<TabsListProps & {
  /**
   * What tabs that do not fit do: `wrap`, the default, or `scroll`.
   */
  overflow?: TabsListVariants['overflow'],
  class?: HTMLAttributes['class']
}>()

const delegatedProps = reactiveOmit(props, 'class', 'overflow')

const { variant } = injectTabsSettings()

const list = useTemplateRef<ComponentPublicInstance>('list')
const row = computed(() => list.value?.$el as HTMLElement | undefined)
const { hiddenBefore, hiddenAfter, arrowStyles, folders, scrollPage } = useTabsScroll(
  row,
  () => props.overflow === 'scroll'
)
</script>

<template>
  <TabsList
    ref="list"
    data-slot="tabs-list"
    :data-variant="variant"
    v-bind="delegatedProps"
    :class="cn(tabsListVariants({ variant, overflow }), props.class)"
  >
    <!-- The arrows are for the pointer only and never take the focus: the arrow keys scroll too. -->
    <div
      v-if="hiddenBefore"
      data-slot="tabs-scroll-left"
      :class="tabsScrollArrowVariants({ side: 'left', fade: !folders })"
      :style="arrowStyles.left"
      aria-hidden="true"
    >
      <Button
        class="pointer-events-auto"
        variant="ghost"
        size="icon-xs"
        tabindex="-1"
        @mousedown.prevent
        @click="scrollPage(-1)"
      >
        <ChevronLeft />
      </Button>
    </div>
    <slot />
    <div
      v-if="hiddenAfter"
      data-slot="tabs-scroll-right"
      :class="tabsScrollArrowVariants({ side: 'right', fade: !folders })"
      :style="arrowStyles.right"
      aria-hidden="true"
    >
      <Button
        class="pointer-events-auto"
        variant="ghost"
        size="icon-xs"
        tabindex="-1"
        @mousedown.prevent
        @click="scrollPage(1)"
      >
        <ChevronRight />
      </Button>
    </div>
  </TabsList>
</template>
