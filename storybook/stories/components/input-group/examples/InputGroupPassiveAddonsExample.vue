<script setup lang="ts">
import { AtSign } from '@lucide/vue'
import { useId } from 'vue'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Label
} from '@north-foundry/web-ui'

const id = useId()
</script>

<template>
  <div class="grid w-full max-w-md gap-5">
    <div class="grid gap-2">
      <Label :for="`${id}-email`">Email</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-email`"
          type="email"
          placeholder="name@example.com"
        />
        <InputGroupAddon><AtSign /></InputGroupAddon>
      </InputGroup>
    </div>

    <div class="grid gap-2">
      <Label :for="`${id}-weight`">Weight</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-weight`"
          type="number"
          inputmode="decimal"
          default-value="120"
        />
        <InputGroupAddon align="inline-end"><InputGroupText>gsm</InputGroupText></InputGroupAddon>
      </InputGroup>
    </div>

    <div class="grid gap-2">
      <Label :for="`${id}-site`">Workspace address</Label>
      <InputGroup>
        <InputGroupInput
          :id="`${id}-site`"
          placeholder="studio"
        />
        <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
        <InputGroupAddon align="inline-end"><InputGroupText>.northfoundry.app</InputGroupText></InputGroupAddon>
      </InputGroup>
    </div>
  </div>
</template>
