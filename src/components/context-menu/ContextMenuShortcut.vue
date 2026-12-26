<script setup lang="ts">
/**
 * The keyboard shortcut of an item, set at its end, such as `⌘S`. It only shows the shortcut:
 * binding the keys is up to the app.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { dropdownMenuShortcutClasses } from '../dropdown-menu/DropdownMenuShortcut'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <span
    data-slot="context-menu-shortcut"
    :class="cn(dropdownMenuShortcutClasses, props.class)"
  >
    <slot />
  </span>
</template>
