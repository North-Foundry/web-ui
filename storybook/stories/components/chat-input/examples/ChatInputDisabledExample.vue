<script setup lang="ts">
import { ref } from 'vue'

import { Plus } from '@lucide/vue'

import { ChatInput, Icon, InputGroupButton } from '@north-foundry/web-ui'

const empty = ref('')
const filled = ref('The conversation is archived.')
</script>

<template>
  <div class="flex flex-col gap-4">
    <ChatInput
      v-model="empty"
      disabled
      placeholder="Messaging is unavailable"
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
    </ChatInput>
    <ChatInput
      v-model="filled"
      disabled
    />
  </div>
</template>
