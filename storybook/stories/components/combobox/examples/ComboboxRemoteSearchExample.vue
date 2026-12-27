<script setup lang="ts">
import { computed, ref } from 'vue'

import { Badge, Button, Combobox, Label } from '@north-foundry/web-ui'

import { createPeopleSearch, initials, type Person } from './data'

const props = withDefaults(defineProps<{
  latency?: number,
  failureRate?: number,
  debounce?: number,
  minQueryLength?: number
}>(), {
  latency: 600,
  failureRate: 0,
  debounce: 250,
  minQueryLength: 1
})

const value = ref<Person | null>(null)
const log = ref({ sent: 0, aborted: 0, last: '' })
const search = createPeopleSearch(() => props, log.value)
const selected = computed(() => (value.value ? `${value.value.name} <${value.value.email}>` : 'null'))
</script>

<template>
  <div class="grid min-h-96 place-items-start justify-center p-12">
    <div class="flex w-80 flex-col gap-3">
      <Label for="assignee">Assignee</Label>
      <Combobox
        id="assignee"
        v-model="value"
        :search="search"
        option-label="name"
        option-key="id"
        :debounce="props.debounce"
        :min-query-length="props.minQueryLength"
        placeholder="Find a person"
        search-placeholder="Name, email or team…"
        prompt-text="Type a name to search the directory"
        empty-text="Nobody matches"
        class="w-full"
      >
        <template #value="{ option }">
          <span class="grid size-5 place-items-center rounded-full bg-accent text-micro font-medium">
            {{ initials(option.name) }}
          </span>
          <span class="truncate">{{ option.name }}</span>
        </template>
        <template #option="{ option }">
          <span class="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-micro font-medium">
            {{ initials(option.name) }}
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate">{{ option.name }}</span>
            <span class="truncate text-micro text-muted-foreground">{{ option.email }}</span>
          </span>
          <Badge variant="outline">{{ option.team }}</Badge>
        </template>
        <template #error="{ retry }">
          <span class="flex flex-col items-center gap-2">
            The directory is unavailable.
            <Button
              size="sm"
              variant="outline"
              @click="retry"
            >Try again</Button>
          </span>
        </template>
      </Combobox>
      <p class="font-mono text-caption text-muted-foreground">value: {{ selected }}</p>
      <p class="font-mono text-caption text-muted-foreground">
        requests: {{ log.sent }} · aborted: {{ log.aborted }} · last: “{{ log.last }}”
      </p>
    </div>
  </div>
</template>
