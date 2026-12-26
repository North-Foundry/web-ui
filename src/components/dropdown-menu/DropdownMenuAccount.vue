<script setup lang="ts">
/**
 * The heading of an account menu: the person's name, with a `description` such as their email
 * below it and any further lines in the slot. The picture is left out unless `avatar` asks for it,
 * since the trigger often shows it already. Themes draw the heading the same way with or without it.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { Avatar } from '../avatar'
import { dropdownMenuAccountClasses } from './DropdownMenuAccount'
import DropdownMenuLabel from './DropdownMenuLabel.vue'

const props = defineProps<{
  name: string,
  description?: string,
  avatar?: boolean,
  src?: string | null,
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <DropdownMenuLabel
    data-account=""
    :class="cn(dropdownMenuAccountClasses, props.class)"
  >
    <Avatar
      v-if="avatar"
      :name="name"
      :src="src"
    />
    <div class="flex min-w-0 flex-col">
      <span class="truncate text-control font-medium text-foreground">{{ name }}</span>
      <span
        v-if="description"
        class="truncate"
      >{{ description }}</span>
      <slot />
    </div>
  </DropdownMenuLabel>
</template>
