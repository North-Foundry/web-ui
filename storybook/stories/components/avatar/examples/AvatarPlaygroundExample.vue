<script setup lang="ts">
import { Avatar } from '@north-foundry/web-ui'

const props = withDefaults(defineProps<{
  name?: string,
  src?: string,
  size?: 'sm' | 'md' | 'lg',
  labelled?: boolean
}>(), {
  name: 'Ada Lovelace',
  src: '',
  size: 'md',
  labelled: true
})
</script>

<template>
  <div class="grid min-h-40 place-items-center p-12">
    <Avatar
      :name="props.name"
      :src="props.src || null"
      :size="props.size"
      :labelled="props.labelled"
    />
  </div>
</template>
