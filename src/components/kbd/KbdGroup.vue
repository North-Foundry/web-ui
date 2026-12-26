<script setup lang="ts">
/**
 * The keys of one shortcut side by side, with any text between them, such as a plus sign.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { kbdGroupClasses } from './KbdGroup'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <kbd
    data-slot="kbd-group"
    :class="cn(kbdGroupClasses, props.class)"
  >
    <slot />
  </kbd>
</template>
