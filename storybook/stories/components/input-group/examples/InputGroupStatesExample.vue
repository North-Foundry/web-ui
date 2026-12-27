<script setup lang="ts">
import { CircleAlert, Copy, Search } from '@lucide/vue'
import { useId } from 'vue'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  Label
} from '@north-foundry/web-ui'

const id = useId()
const key = 'nf_7Q2x9K'

/**
 * Copies the read-only key, which is the action a read-only field usually offers.
 */
async function copyKey(): Promise<void> {
  await navigator.clipboard?.writeText(key)
}
</script>

<template>
  <div class="grid w-full max-w-md gap-5">
    <div class="grid gap-2">
      <Label :for="`${id}-disabled`">Disabled</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-disabled`"
          default-value="Archived project"
          disabled
        />
        <InputGroupAddon><Search /></InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Copy name"
            disabled
          >
            <Copy />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>

    <div class="grid gap-2">
      <Label :for="`${id}-invalid`">Invalid</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-invalid`"
          type="email"
          default-value="studio@"
          aria-invalid="true"
          :aria-describedby="`${id}-invalid-error`"
        />
        <InputGroupAddon
          align="inline-end"
          class="text-destructive"
        >
          <CircleAlert />
        </InputGroupAddon>
      </InputGroup>
      <p
        :id="`${id}-invalid-error`"
        class="text-control text-destructive"
      >
        Enter a complete email address.
      </p>
    </div>

    <div class="grid gap-2">
      <Label :for="`${id}-readonly`">Read-only</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-readonly`"
          :default-value="key"
          readonly
          :aria-describedby="`${id}-readonly-help`"
        />
        <InputGroupAddon><InputGroupText>Key</InputGroupText></InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Copy key"
            @click="copyKey"
          >
            <Copy />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p
        :id="`${id}-readonly-help`"
        class="text-control text-muted-foreground"
      >
        Focusable and selectable, but not editable.
      </p>
    </div>
  </div>
</template>
