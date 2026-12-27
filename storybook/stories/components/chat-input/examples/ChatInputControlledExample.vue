<script setup lang="ts">
import { ref } from 'vue'

import { Button, ChatInput } from '@north-foundry/web-ui'

const message = ref('')
const submitted = ref<string[]>([])
const input = ref<InstanceType<typeof ChatInput>>()

/**
 * Replaces the text from outside, as a suggested prompt would.
 */
function suggest(): void {
  message.value = 'Summarise the minutes of the last owners’ meeting, with every decision and who voted for it.'
  input.value?.focus()
}

/**
 * Adds a line from outside, as a template or a quoted reply would.
 */
function appendLine(): void {
  message.value = `${message.value}${message.value ? '\n' : ''}— Added from outside the input.`
}

/**
 * Records the message and clears the field, as an application does once it accepts a message.
 */
function accept(text: string): void {
  submitted.value = [text.trim(), ...submitted.value].slice(0, 3)
  message.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="outline"
        @click="suggest"
      >
        Suggest a prompt
      </Button>
      <Button
        size="sm"
        variant="outline"
        @click="appendLine"
      >
        Append a line
      </Button>
      <Button
        size="sm"
        variant="outline"
        :disabled="!message"
        @click="message = ''"
      >
        Clear
      </Button>
    </div>
    <ChatInput
      ref="input"
      v-model="message"
      @submit="accept"
    />
    <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-control">
      <dt class="text-muted-foreground">Characters</dt>
      <dd>{{ message.length }}</dd>
      <dt class="text-muted-foreground">Submitted</dt>
      <dd>
        <ol
          v-if="submitted.length"
          class="list-decimal pl-4"
        >
          <li
            v-for="(text, index) in submitted"
            :key="index"
            class="wrap-break-word"
          >
            {{ text }}
          </li>
        </ol>
        <span
          v-else
          class="text-muted-foreground"
        >Nothing yet</span>
      </dd>
    </dl>
  </div>
</template>
