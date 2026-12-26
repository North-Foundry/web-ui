<script setup lang="ts">
import { useId } from 'vue'

import {
  Checkbox,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input
} from '@north-foundry/web-ui'

const id = useId()
const passwordErrors = [
  { message: 'Use at least 12 characters.' },
  { message: 'Include a number or a symbol.' }
]
</script>

<template>
  <FieldGroup class="w-full max-w-md">
    <FieldSet>
      <FieldLegend>Account</FieldLegend>
      <FieldGroup>
        <Field data-invalid="true">
          <FieldLabel :for="`${id}-email`">Email</FieldLabel>
          <Input
            :id="`${id}-email`"
            type="email"
            default-value="studio@"
            aria-invalid="true"
            :aria-describedby="`${id}-email-error`"
          />
          <FieldError :id="`${id}-email-error`">Enter a complete email address.</FieldError>
        </Field>
        <Field data-invalid="true">
          <FieldLabel :for="`${id}-password`">Password</FieldLabel>
          <Input
            :id="`${id}-password`"
            type="password"
            default-value="short"
            aria-invalid="true"
            :aria-describedby="`${id}-password-error`"
          />
          <FieldError
            :id="`${id}-password-error`"
            :errors="passwordErrors"
          />
        </Field>
      </FieldGroup>
    </FieldSet>

    <FieldSet disabled>
      <FieldLegend>Team</FieldLegend>
      <FieldDescription>Only the workspace owner can change these settings.</FieldDescription>
      <FieldGroup>
        <Field data-disabled="true">
          <FieldLabel :for="`${id}-team`">Team name</FieldLabel>
          <Input
            :id="`${id}-team`"
            default-value="North Foundry"
          />
        </Field>
        <Field
          orientation="horizontal"
          data-disabled="true"
        >
          <Checkbox
            :id="`${id}-invites`"
            :default-value="true"
          />
          <FieldLabel
            :for="`${id}-invites`"
            class="font-normal"
          >
            Members can invite guests
          </FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  </FieldGroup>
</template>
