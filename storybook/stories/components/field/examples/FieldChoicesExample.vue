<script setup lang="ts">
import { useId } from 'vue'

import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Switch
} from '@north-foundry/web-ui'

const id = useId()
const topics = [
  { value: 'materials', label: 'New materials', checked: true },
  { value: 'finishes', label: 'Finishes and coatings', checked: true },
  { value: 'events', label: 'Studio events', checked: false }
]
</script>

<template>
  <FieldGroup class="w-full max-w-md">
    <FieldSet>
      <FieldLegend variant="label">Newsletter topics</FieldLegend>
      <FieldDescription>Pick what the monthly note covers.</FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        <Field
          v-for="topic in topics"
          :key="topic.value"
          orientation="horizontal"
        >
          <Checkbox
            :id="`${id}-${topic.value}`"
            :default-value="topic.checked"
          />
          <FieldLabel
            :for="`${id}-${topic.value}`"
            class="font-normal"
          >
            {{ topic.label }}
          </FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>

    <FieldSet>
      <FieldLegend variant="label">Notifications</FieldLegend>
      <FieldGroup>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel :for="`${id}-proofs`">Proof ready</FieldLabel>
            <FieldDescription>An email when a proof is waiting for your approval.</FieldDescription>
          </FieldContent>
          <Switch
            :id="`${id}-proofs`"
            :default-value="true"
          />
        </Field>
        <Field orientation="horizontal">
          <Checkbox :id="`${id}-shipping`" />
          <FieldContent>
            <FieldLabel :for="`${id}-shipping`">Shipping updates</FieldLabel>
            <FieldDescription>Tracking links as the parcel moves.</FieldDescription>
          </FieldContent>
        </Field>
      </FieldGroup>
    </FieldSet>
  </FieldGroup>
</template>
