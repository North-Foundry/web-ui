<script setup lang="ts">
/**
 * The header: the title over its description. It shares the alert dialog's layout.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { alertDialogHeaderClasses } from '../alert-dialog/AlertDialogHeader'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="dialog-header"
    :class="cn(alertDialogHeaderClasses, props.class)"
  >
    <slot />
  </div>
</template>
