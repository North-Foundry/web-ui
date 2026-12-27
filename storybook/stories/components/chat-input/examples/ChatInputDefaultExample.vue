<script setup lang="ts">
import { ref } from 'vue'

import { ChatInput } from '@north-foundry/web-ui'

const message = ref('')
const lastSent = ref('')

/**
 * Accepts the message and clears the field, which collapses it back to one row.
 */
function send(text: string): void {
  lastSent.value = text.trim()
  message.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <ChatInput
      v-model="message"
      @submit="send"
    />
    <p class="text-control text-muted-foreground">
      {{ lastSent ? `Sent: ${lastSent}` : 'Enter sends, Shift+Enter adds a line.' }}
    </p>
  </div>
</template>
