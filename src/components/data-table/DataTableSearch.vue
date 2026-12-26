<script setup lang="ts">
/**
 * The field that searches every column. What is typed counts after a short pause, or at once with
 * Enter; Escape empties it.
 */
import { Search, X } from '@lucide/vue'
import { type HTMLAttributes, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'

import { cn } from '../../lib/utils'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '../input-group'
import { useDataTableFilters } from './composables/useDataTableFilters'
import { TYPING_PAUSE } from './core/filter'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const { search, compact, translate, setSearch } = useDataTableFilters()
const root = useTemplateRef<HTMLDivElement>('root')
const draft = ref(search.value)
let timer: ReturnType<typeof setTimeout> | undefined

/**
 * Searches for what the field holds, if the table does not already.
 */
function commit(): void {
  clearTimeout(timer)
  if (draft.value !== search.value) {
    setSearch(draft.value)
  }
}

/**
 * Shows what is typed and searches for it after a pause.
 */
function change(text: string | number): void {
  draft.value = String(text)
  clearTimeout(timer)
  timer = setTimeout(commit, TYPING_PAUSE)
}

/**
 * Empties the field and keeps the focus in it, since the button that asked for it goes away.
 */
function clear(): void {
  draft.value = ''
  commit()
  root.value?.querySelector('input')?.focus()
}

/**
 * Follows a search changed from outside.
 */
watch(search, (text) => {
  clearTimeout(timer)
  draft.value = text
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    ref="root"
    role="search"
    :class="cn(compact ? 'w-full' : 'w-60', props.class)"
  >
    <InputGroup class="h-control-sm">
      <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
      <InputGroupInput
        type="text"
        autocomplete="off"
        enterkeyhint="search"
        :aria-label="translate('dataTable.search', {})"
        :placeholder="translate('dataTable.search', {})"
        :model-value="draft"
        @update:model-value="change"
        @keydown.enter.prevent="commit"
        @keydown.esc="draft && clear()"
      />
      <InputGroupAddon
        v-if="draft"
        align="inline-end"
      >
        <InputGroupButton
          size="icon-xs"
          :aria-label="translate('dataTable.clearSearch', {})"
          @click="clear"
        >
          <X aria-hidden="true" />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  </div>
</template>
