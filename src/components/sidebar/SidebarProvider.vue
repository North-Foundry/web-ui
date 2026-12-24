<script setup lang="ts">
/**
 * Goes around the sidebar and the page: it holds whether the sidebar is open, remembers it in a
 * cookie and toggles it with Command or Control and B. Control it with `v-model:open`, or read the
 * cookie on the server and pass `default-open`.
 */
import { defaultDocument, useEventListener, useMediaQuery, useVModel } from '@vueuse/core';
import { type HTMLAttributes, type Ref, computed, ref, useTemplateRef } from 'vue';

import { cn } from '../../lib/utils';
import { TooltipProvider } from '../tooltip';
import {
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_NAME,
  SIDEBAR_KEYBOARD_SHORTCUT,
  isSidebarOpen,
  provideSidebarContext,
  sidebarProviderClasses,
} from './SidebarProvider';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    defaultOpen?: boolean;
    open?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  { defaultOpen: undefined, open: undefined },
);
const emits = defineEmits<{ 'update:open': [open: boolean] }>();

const wrapper = useTemplateRef<HTMLElement>('wrapper');

/*
 * Just under Tailwind's `md`, from which the sidebar stands beside the page.
 */
const isMobile = useMediaQuery('(max-width: 767.98px)');
const openMobile = ref(false);

const open = useVModel(props, 'open', emits, {
  defaultValue: props.defaultOpen ?? isSidebarOpen(defaultDocument?.cookie),
  passive: (props.open === undefined) as false,
}) as Ref<boolean>;

/**
 * Opens or collapses the sidebar beside the page and remembers it.
 */
function setOpen(value: boolean): void {
  open.value = value;
  document.cookie = `${SIDEBAR_COOKIE_NAME}=${value}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
}

/**
 * Opens or closes the drawer, which nothing remembers.
 */
function setOpenMobile(value: boolean): void {
  openMobile.value = value;
}

/**
 * Toggles the drawer on a small screen and the sidebar beside the page on any other.
 */
function toggleSidebar(): void {
  if (isMobile.value) {
    setOpenMobile(!openMobile.value);
  } else {
    setOpen(!open.value);
  }
}

useEventListener('keydown', (event: KeyboardEvent) => {
  /*
   * An editor that makes text bold with the same keys has already claimed the event.
   */
  if (event.defaultPrevented || event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT) {
    return;
  }
  if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    toggleSidebar();
  }
});

provideSidebarContext({
  state: computed(() => (open.value ? 'expanded' : 'collapsed')),
  open,
  setOpen,
  isMobile,
  openMobile,
  setOpenMobile,
  toggleSidebar,
  wrapper,
});
</script>

<template>
  <TooltipProvider :delay-duration="0">
    <div
      ref="wrapper"
      data-slot="sidebar-wrapper"
      v-bind="$attrs"
      :class="cn(sidebarProviderClasses, props.class)"
    >
      <slot />
    </div>
  </TooltipProvider>
</template>
