<script setup lang="ts">
import { Avatar } from '@north-foundry/web-ui'

const sizes = ['sm', 'md', 'lg'] as const
const names = ['Ada Lovelace', 'grace.hopper@example.com', 'Linus']
</script>

<template>
  <div class="grid min-h-screen md:grid-cols-2">
    <section
      v-for="scheme in ['dark', 'paper']"
      :key="scheme"
      :class="scheme"
      class="flex flex-col gap-6 bg-background p-10"
    >
      <p class="label">.{{ scheme }}</p>
      <div
        v-for="size in sizes"
        :key="size"
        class="flex items-center gap-3"
      >
        <Avatar
          v-for="name in names"
          :key="name"
          :name="name"
          :size="size"
        />
      </div>
    </section>
  </div>
</template>
