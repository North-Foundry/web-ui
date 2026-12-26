<script setup lang="ts">
/**
 * A person's picture in a circle, falling back to the initials of `name` while the picture
 * loads, when it fails or when there is none. Decorative by default, since the name usually sits
 * next to it; pass `labelled` when the avatar stands alone so assistive technology reads the name.
 *
 * The initials sit on a tint of the text colour around them, so the circle stands out on any
 * surface, a highlighted row included.
 */
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui'
import { type HTMLAttributes, computed } from 'vue'

import { cn } from '../../lib/utils'
import { type AvatarVariants, avatarVariants, initialsOf } from './Avatar'

const props = defineProps<{
  name: string,
  src?: string | null,
  size?: AvatarVariants['size'],
  labelled?: boolean,
  class?: HTMLAttributes['class']
}>()

const initials = computed(() => initialsOf(props.name))
</script>

<template>
  <AvatarRoot
    data-slot="avatar"
    :role="labelled ? 'img' : undefined"
    :aria-label="labelled ? name : undefined"
    :aria-hidden="labelled ? undefined : 'true'"
    :class="cn(avatarVariants({ size }), props.class)"
  >
    <AvatarImage
      v-if="src"
      :src="src"
      alt=""
      class="aspect-square size-full object-cover"
    />
    <AvatarFallback class="flex size-full items-center justify-center bg-current/15 font-medium">
      {{ initials }}
    </AvatarFallback>
  </AvatarRoot>
</template>
