<script setup lang="ts">
import { Search as SearchIcon } from '@lucide/vue'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText
} from '@north-foundry/web-ui'
</script>

<template>
  <div class="w-full max-w-md">
    <InputGroup>
      <InputGroupInput
        placeholder="Search"
        aria-label="Search"
      />
      <InputGroupAddon><SearchIcon /></InputGroupAddon>
      <InputGroupAddon align="inline-end"><InputGroupText>12 results</InputGroupText></InputGroupAddon>
    </InputGroup>
  </div>
</template>
