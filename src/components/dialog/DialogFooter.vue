<script setup lang="ts">
/**
 * The footer, which holds the dialog's buttons. It shares the alert dialog's layout.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { alertDialogFooterClasses } from '../alert-dialog/AlertDialogFooter'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="dialog-footer"
    :class="cn(alertDialogFooterClasses, props.class)"
  >
    <slot />
  </div>
</template>
