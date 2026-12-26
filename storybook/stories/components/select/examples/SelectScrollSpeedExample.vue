<script setup lang="ts">
import { ref } from 'vue'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@north-foundry/web-ui'

import { zones } from './data'

const props = withDefaults(defineProps<{ scrollSpeedFactor?: number }>(), {
  scrollSpeedFactor: 0.25
})

const value = ref('UTC+1')
</script>

<template>
  <div class="grid min-h-72 place-items-start justify-center p-12">
    <Select v-model="value">
      <SelectTrigger
        aria-label="Choose a timezone"
        class="w-56"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        class="max-h-64"
        :scroll-speed-factor="props.scrollSpeedFactor"
      >
        <SelectItem
          v-for="zone in zones"
          :key="zone"
          :value="zone"
        >
          {{ zone }}
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
