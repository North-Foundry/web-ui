<script setup lang="ts">
/**
 * The sidebar: a panel beside the page that collapses to a rail of icons or off the screen, and on
 * a small screen a drawer over the page. It goes inside a `SidebarProvider`, before the
 * `SidebarInset`.
 */
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { useExposedLayer } from '../../lib/layer'
import { useScheme } from '../../lib/scheme'
import { cn } from '../../lib/utils'
import { alertDialogOverlayClasses } from '../alert-dialog/AlertDialogContent'
import {
  sidebarContainerClasses,
  sidebarDrawerClasses,
  sidebarGapClasses,
  sidebarPanelClasses,
  sidebarStaticClasses
} from './Sidebar'
import { useSidebar } from './SidebarProvider'

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(
  defineProps<{
    side?: 'left' | 'right',
    /**
     * `sidebar` for a column against the edge, `floating` for a framed panel, `inset` for one that
     * shares its ground with the page's surroundings.
     */
    variant?: 'sidebar' | 'floating' | 'inset',
    /**
     * What collapsing does: `offcanvas` slides it away, `icon` leaves a rail, `none` turns it off.
     */
    collapsible?: 'offcanvas' | 'icon' | 'none',
    /**
     * The drawer's accessible name and description.
     */
    label?: string,
    description?: string,
    class?: HTMLAttributes['class']
  }>(),
  {
    side: 'left',
    variant: 'sidebar',
    collapsible: 'offcanvas',
    label: 'Sidebar',
    description: 'Navigation of the application.'
  }
)

const { isMobile, state, openMobile, setOpenMobile, wrapper } = useSidebar()
const scheme = useScheme(wrapper, openMobile)
useExposedLayer('layer')
</script>

<template>
  <div
    v-if="collapsible === 'none'"
    data-slot="sidebar"
    data-sidebar="sidebar"
    v-bind="$attrs"
    :class="cn(sidebarStaticClasses, props.class)"
  >
    <slot />
  </div>

  <DialogRoot
    v-else-if="isMobile"
    :open="openMobile"
    @update:open="setOpenMobile"
  >
    <DialogPortal>
      <div
        ref="layer"
        :class="scheme"
        class="contents"
      >
        <DialogOverlay
          data-slot="sidebar-overlay"
          :class="alertDialogOverlayClasses"
        />
        <!--
          The class of the sidebar places it beside the page, so the drawer leaves it out.
        -->
        <DialogContent
          data-slot="sidebar"
          data-sidebar="sidebar"
          data-mobile="true"
          :data-side="side"
          v-bind="$attrs"
          :class="sidebarDrawerClasses"
        >
          <DialogTitle class="sr-only">{{ label }}</DialogTitle>
          <DialogDescription class="sr-only">{{ description }}</DialogDescription>
          <slot />
        </DialogContent>
      </div>
    </DialogPortal>
  </DialogRoot>

  <div
    v-else
    class="group peer hidden text-sidebar-foreground md:block"
    data-slot="sidebar"
    :data-state="state"
    :data-collapsible="state === 'collapsed' ? collapsible : ''"
    :data-variant="variant"
    :data-side="side"
  >
    <div
      data-slot="sidebar-gap"
      :class="sidebarGapClasses"
    />
    <div
      data-slot="sidebar-container"
      :data-side="side"
      v-bind="$attrs"
      :class="cn(sidebarContainerClasses, props.class)"
    >
      <div
        data-slot="sidebar-panel"
        data-sidebar="sidebar"
        :class="sidebarPanelClasses"
      >
        <slot />
      </div>
    </div>
  </div>
</template>
