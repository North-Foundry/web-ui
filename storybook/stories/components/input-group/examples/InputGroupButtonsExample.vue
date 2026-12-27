<script setup lang="ts">
import { Eye, EyeOff, Search, X } from '@lucide/vue'
import { ref, useId } from 'vue'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Label
} from '@north-foundry/web-ui'

const id = useId()
const visible = ref(false)
const query = ref('Ledger')
const submitted = ref('')

/**
 * Empties the search and puts the caret back in the field, since the clear button disappears.
 */
function clearQuery(): void {
  query.value = ''
  document.getElementById(`${id}-query`)?.focus()
}
</script>

<template>
  <div class="grid w-full max-w-md gap-5">
    <div class="grid gap-2">
      <Label :for="`${id}-password`">Password</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-password`"
          :type="visible ? 'text' : 'password'"
          default-value="north-foundry"
          autocomplete="off"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            :aria-label="visible ? 'Hide password' : 'Show password'"
            :aria-pressed="visible"
            @click="visible = !visible"
          >
            <EyeOff v-if="visible" />
            <Eye v-else />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>

    <form
      class="grid gap-2"
      role="search"
      @submit.prevent="submitted = query"
    >
      <Label :for="`${id}-query`">Search the archive</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-query`"
          v-model="query"
          type="search"
          placeholder="Search"
        />
        <InputGroupAddon><Search /></InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            v-if="query"
            size="icon-xs"
            aria-label="Clear search"
            @click="clearQuery"
          >
            <X />
          </InputGroupButton>
          <InputGroupButton
            type="submit"
            variant="secondary"
          >
            Search
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p
        class="text-control text-muted-foreground"
        aria-live="polite"
      >
        {{ submitted ? `Searched for “${submitted}”.` : 'Press Enter or Search to submit.' }}
      </p>
    </form>
  </div>
</template>
