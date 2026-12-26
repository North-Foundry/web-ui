<script setup lang="ts">
import { ref } from 'vue'

import { Combobox, Label } from '@north-foundry/web-ui'

import { materials } from './data'

const value = ref<string | null>('Cobalt')
</script>

<template>
  <div class="grid min-h-96 place-items-start justify-center p-12">
    <div class="flex w-56 flex-col gap-2">
      <Label for="material">Material</Label>
      <Combobox
        id="material"
        v-model="value"
        :options="materials"
        class="w-full"
      />
    </div>
  </div>
</template>
