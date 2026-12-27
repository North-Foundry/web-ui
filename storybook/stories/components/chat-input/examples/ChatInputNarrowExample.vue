<script setup lang="ts">
import { ref } from 'vue'

import { Plus } from '@lucide/vue'

import { ChatInput, Icon, InputGroupButton } from '@north-foundry/web-ui'

const message = ref('')
</script>

<template>
  <aside class="flex w-full max-w-72 flex-col gap-4 border border-rule p-3">
    <p class="label">Assistant</p>
    <p class="text-control wrap-break-word text-muted-foreground">
      The input follows its container, not the viewport. Try a long word or a link:
      https://example.com/condominium/regulations/article-1123-extraordinary-expenses
    </p>
    <ChatInput
      v-model="message"
      placeholder="Ask the assistant…"
      @submit="message = ''"
    >
      <template #leading>
        <InputGroupButton
          size="icon-sm"
          aria-label="Add attachment"
        >
          <Icon :icon="Plus" />
        </InputGroupButton>
      </template>
    </ChatInput>
  </aside>
</template>
