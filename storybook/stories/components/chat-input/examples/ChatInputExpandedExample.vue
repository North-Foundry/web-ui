<script setup lang="ts">
import { ref } from 'vue'

import { Plus } from '@lucide/vue'

import { ChatInput, Icon, InputGroupButton } from '@north-foundry/web-ui'

const draft = ref('')
const prompt = ref('')
</script>

<template>
  <div class="flex flex-col gap-8">
    <section class="flex flex-col gap-3">
      <p class="label">default-expanded</p>
      <ChatInput
        v-model="draft"
        default-expanded
        @submit="draft = ''"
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
      <p class="text-control text-muted-foreground">
        Starts expanded and stays so for short messages; collapses once a long text is shortened to one row.
      </p>
    </section>
    <section class="flex flex-col gap-3">
      <p class="label">layout="expanded" :min-rows="3"</p>
      <ChatInput
        v-model="prompt"
        layout="expanded"
        :min-rows="3"
        placeholder="How can I help today?"
        @submit="prompt = ''"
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
      <p class="text-control text-muted-foreground">
        Always expanded, as on the start screen of an assistant.
      </p>
    </section>
  </div>
</template>
