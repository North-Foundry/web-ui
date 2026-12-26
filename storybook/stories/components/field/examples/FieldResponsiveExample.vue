<script setup lang="ts">
import { useId } from 'vue'

import {
  Button,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input
} from '@north-foundry/web-ui'

const id = useId()
</script>

<template>
  <FieldSet class="w-full max-w-2xl">
    <FieldLegend>Profile</FieldLegend>
    <FieldDescription>
      Labels sit beside their fields once the group is wide enough. Read the
      <a href="#">profile guidelines</a>.
    </FieldDescription>
    <FieldGroup>
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel :for="`${id}-display`">Display name</FieldLabel>
          <FieldDescription>Shown on shared proofs.</FieldDescription>
        </FieldContent>
        <Input
          :id="`${id}-display`"
          placeholder="Ada"
          class="md:max-w-64"
        />
      </Field>
      <FieldSeparator />
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel :for="`${id}-site`">Website</FieldLabel>
          <FieldDescription>A link on your public page.</FieldDescription>
        </FieldContent>
        <Input
          :id="`${id}-site`"
          type="url"
          placeholder="https://"
          class="md:max-w-64"
        />
      </Field>
      <FieldSeparator>or</FieldSeparator>
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel :for="`${id}-import`">Import</FieldLabel>
          <FieldDescription>Fill the profile from an existing account.</FieldDescription>
        </FieldContent>
        <Button
          :id="`${id}-import`"
          variant="outline"
        >
          Import profile
        </Button>
      </Field>
    </FieldGroup>
  </FieldSet>
</template>
