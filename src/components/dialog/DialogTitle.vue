<script setup lang="ts">
/**
 * The dialog's accessible name; screen readers announce it when the dialog opens. Windows XP and
 * Vista set it in the window's title bar.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DialogTitleProps } from 'reka-ui';
import { DialogTitle } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { alertDialogTitleClasses } from '../alert-dialog/AlertDialogTitle';

const props = defineProps<DialogTitleProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <DialogTitle
    data-slot="dialog-title"
    v-bind="delegatedProps"
    :class="cn(alertDialogTitleClasses, props.class)"
  >
    <slot />
  </DialogTitle>
</template>
