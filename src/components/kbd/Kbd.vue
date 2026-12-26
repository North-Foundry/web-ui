<script setup lang="ts">
/**
 * The name of a key, such as `Esc`, drawn as a key cap. It only shows the shortcut and does not
 * listen for it. An icon needs a text equivalent for screen readers.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { kbdClasses } from './Kbd'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <kbd
    data-slot="kbd"
    :class="cn(kbdClasses, props.class)"
  >
    <slot />
  </kbd>
</template>
