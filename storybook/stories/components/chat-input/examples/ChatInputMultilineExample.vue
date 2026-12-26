<script setup lang="ts">
import { ref } from 'vue'

import { ChatInput } from '@north-foundry/web-ui'

const message = ref(
  'How are extraordinary expenses split in a condominium?\n\nThe roof repair was approved last month, and I would like to know which owners pay for it and in what share.'
)
</script>

<template>
  <ChatInput
    v-model="message"
    @submit="message = ''"
  />
</template>
