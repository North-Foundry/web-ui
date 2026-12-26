<script setup lang="ts">
import { ref } from 'vue'

import { Combobox } from '@north-foundry/web-ui'

import { countries, materials } from './data'

const picks = ref<Record<string, string | null>>({ default: 'Cobalt', sm: 'Cobalt' })

/**
 * Lists Paper as unavailable, to show a disabled option.
 */
function isUnavailable(material: string): boolean {
  return material === 'Paper'
}
</script>

<template>
  <div class="grid min-h-screen md:grid-cols-2">
    <section
      v-for="scheme in ['dark', 'paper']"
      :key="scheme"
      :class="scheme"
      class="flex flex-col gap-8 p-10"
    >
      <p class="label">.{{ scheme }}</p>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">sizes</p>
        <div class="flex flex-wrap items-center gap-3">
          <Combobox
            v-for="size in ['default', 'sm']"
            :key="size"
            v-model="picks[size]"
            :size="size"
            :options="materials"
            class="w-44"
          />
        </div>
      </div>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">disabled option</p>
        <Combobox
          :options="materials"
          :option-disabled="isUnavailable"
          placeholder="Choose a material"
          class="w-56"
        />
      </div>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">invalid, disabled</p>
        <div class="flex flex-wrap items-center gap-3">
          <Combobox
            :options="countries"
            option-label="name"
            option-key="code"
            placeholder="Required"
            aria-invalid="true"
            class="w-44"
          />
          <Combobox
            :options="countries"
            option-label="name"
            option-key="code"
            placeholder="Disabled"
            disabled
            class="w-44"
          />
        </div>
      </div>
    </section>
  </div>
</template>
