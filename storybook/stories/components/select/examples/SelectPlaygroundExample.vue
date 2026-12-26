<script setup lang="ts">
import { ref } from 'vue'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@north-foundry/web-ui'

import { materials } from './data'

const props = withDefaults(defineProps<{
  size?: 'default' | 'sm',
  placeholder?: string,
  disabled?: boolean,
  invalid?: boolean,
  scrollSpeedFactor?: number
}>(), {
  size: 'default',
  placeholder: 'Choose a material',
  disabled: false,
  invalid: false,
  scrollSpeedFactor: 0.25
})

const value = ref<string>()
</script>

<template>
  <div class="grid min-h-72 place-items-start justify-center p-12">
    <Select
      v-model="value"
      :disabled="props.disabled"
    >
      <SelectTrigger
        :size="props.size"
        :aria-invalid="props.invalid || undefined"
        class="w-56"
      >
        <SelectValue :placeholder="props.placeholder" />
      </SelectTrigger>
      <SelectContent :scroll-speed-factor="props.scrollSpeedFactor">
        <SelectItem
          v-for="material in materials"
          :key="material"
          :value="material"
        >
          {{ material }}
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
