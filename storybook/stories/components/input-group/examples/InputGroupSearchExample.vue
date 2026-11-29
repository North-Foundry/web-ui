<script setup lang="ts">
import { Search as SearchIcon } from '@lucide/vue';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@north-foundry/web-ui';
</script>

<template>
  <div class="mx-auto w-full max-w-md p-6 sm:p-8">
    <InputGroup>
      <InputGroupInput placeholder="Search" aria-label="Search" />
      <InputGroupAddon><SearchIcon /></InputGroupAddon>
      <InputGroupAddon align="inline-end"><InputGroupText>12 results</InputGroupText></InputGroupAddon>
    </InputGroup>
  </div>
</template>
