<script setup lang="ts">
/**
 * The dialog's description; screen readers read it after the title.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DialogDescriptionProps } from 'reka-ui';
import { DialogDescription } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { alertDialogDescriptionClasses } from '../alert-dialog/AlertDialogDescription';

const props = defineProps<DialogDescriptionProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <DialogDescription
    data-slot="dialog-description"
    v-bind="delegatedProps"
    :class="cn(alertDialogDescriptionClasses, props.class)"
  >
    <slot />
  </DialogDescription>
</template>
