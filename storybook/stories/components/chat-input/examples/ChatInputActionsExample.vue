<script setup lang="ts">
import { ref } from 'vue'

import { ChevronDown, Mic, Plus } from '@lucide/vue'

import { ChatInput, Icon, InputGroupButton } from '@north-foundry/web-ui'

const message = ref('')

/**
 * Clears the field once the message is accepted.
 */
function send(): void {
  message.value = ''
}
</script>

<template>
  <ChatInput
    v-model="message"
    placeholder="Ask about this building…"
    @submit="send"
  >
    <template #leading="{ disabled }">
      <InputGroupButton
        size="icon-sm"
        aria-label="Add attachment"
        :disabled="disabled"
      >
        <Icon :icon="Plus" />
      </InputGroupButton>
    </template>
    <template #trailing="{ disabled }">
      <InputGroupButton
        size="sm"
        aria-label="Model: Standard"
        :disabled="disabled"
      >
        Standard
        <Icon :icon="ChevronDown" />
      </InputGroupButton>
      <InputGroupButton
        size="icon-sm"
        aria-label="Dictate"
        :disabled="disabled"
      >
        <Icon :icon="Mic" />
      </InputGroupButton>
    </template>
  </ChatInput>
</template>
