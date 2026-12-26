<script setup lang="ts">
import { ref } from 'vue'

import { ChatInput } from '@north-foundry/web-ui'

const paragraph =
  'Each owner contributes to the common expenses in proportion to the value of their unit, unless the condominium rules say otherwise.'
const message = ref(Array.from({ length: 6 }, (_, index) => `${index + 1}. ${paragraph}`).join('\n'))
</script>

<template>
  <ChatInput
    v-model="message"
    :max-rows="4"
    @submit="message = ''"
  />
</template>
