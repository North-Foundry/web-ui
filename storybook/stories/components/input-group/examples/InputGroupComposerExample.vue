<script setup lang="ts">
import { ref } from 'vue'

import { ArrowUp } from '@lucide/vue'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea
} from '@north-foundry/web-ui'

const value = ref('')
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-6 sm:p-8">
    <div class="w-full max-w-3xl">
      <InputGroup class="rounded-xl">
        <InputGroupTextarea
          v-model="value"
          rows="3"
          class="min-h-28 max-h-48"
          placeholder="Write a message"
          aria-label="Message"
        />
        <InputGroupAddon align="block-end">
          <InputGroupText>{{ value.length }} / 4000</InputGroupText>
          <InputGroupButton
            size="icon-sm"
            variant="default"
            class="ml-auto rounded-full"
            :disabled="!value.trim()"
            aria-label="Send"
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  </div>
</template>
