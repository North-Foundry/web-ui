<script setup lang="ts">
import { ref } from 'vue'

import { Combobox } from '@north-foundry/web-ui'

import { countries, type Country } from './data'

const value = ref<Country | null>(countries.find((country) => country.code === 'IT') ?? null)

/**
 * Matches a query against the name, the ISO code and the dialling code.
 */
function matchCountry(country: Country, query: string): boolean {
  const term = query.toLowerCase()
  return [country.name, country.code, country.dial].some((field) => field.toLowerCase().includes(term))
}
</script>

<template>
  <div class="grid min-h-96 place-items-start justify-center p-12">
    <Combobox
      v-model="value"
      :options="countries"
      option-label="name"
      option-key="code"
      :filter="matchCountry"
      search-placeholder="Name, code or +dial…"
      class="w-80"
    >
      <template #value="{ option }">
        <span>{{ option.flag }}</span>
        <span class="truncate">{{ option.name }}</span>
        <span class="text-muted-foreground">{{ option.dial }}</span>
      </template>
      <template #option="{ option, selected, highlighted }">
        <span class="text-heading">{{ option.flag }}</span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="truncate">{{ option.name }}</span>
          <span class="text-micro text-muted-foreground">
            {{ selected ? 'Current · ' : '' }}{{ option.region }}
          </span>
        </span>
        <span
          v-if="highlighted && !selected"
          class="font-mono text-micro text-muted-foreground"
        >Enter ↵</span>
        <span
          v-else
          class="font-mono text-micro text-muted-foreground"
        >{{ option.dial }}</span>
      </template>
    </Combobox>
  </div>
</template>
