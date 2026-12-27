<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import { ChatInput } from '@north-foundry/web-ui'

const message = ref('')
const generating = ref(true)
const status = ref('Generating a reply…')
let timer: ReturnType<typeof setTimeout> | undefined

/**
 * Pretends to generate a reply for a few seconds, as an application would while streaming.
 */
function send(): void {
  message.value = ''
  generating.value = true
  status.value = 'Generating a reply…'
  clearTimeout(timer)
  timer = setTimeout(() => {
    generating.value = false
    status.value = 'Reply finished.'
  }, 4000)
}

/**
 * Stops the pretend generation, as an application would abort its stream.
 */
function stop(): void {
  clearTimeout(timer)
  generating.value = false
  status.value = 'Generation stopped.'
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="flex flex-col gap-3">
    <ChatInput
      v-model="message"
      :loading="generating"
      @submit="send"
      @stop="stop"
    />
    <p
      class="text-control text-muted-foreground"
      aria-live="polite"
    >
      {{ status }}
    </p>
  </div>
</template>
