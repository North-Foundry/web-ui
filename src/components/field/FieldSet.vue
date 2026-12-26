<script setup lang="ts">
/**
 * A native `fieldset` that groups related fields under one legend. Disabling it disables every
 * native control inside.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { fieldSetClasses } from './FieldSet'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <fieldset
    data-slot="field-set"
    :class="cn(fieldSetClasses, props.class)"
  >
    <slot />
  </fieldset>
</template>
