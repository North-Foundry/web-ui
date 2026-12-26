<script setup lang="ts">
import { useId } from 'vue'

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  RadioGroup,
  RadioGroupItem
} from '@north-foundry/web-ui'

const id = useId()
const plans = [
  { value: 'draft', title: 'Draft', description: 'Fast low-resolution proofs for layout checks.' },
  { value: 'studio', title: 'Studio', description: 'Colour-managed prints on matte paper.' },
  { value: 'archive', title: 'Archive', description: 'Pigment prints on cotton rag, signed.' }
]
</script>

<template>
  <FieldSet class="w-full max-w-md">
    <FieldLegend variant="label">Print quality</FieldLegend>
    <FieldDescription>Choose how the order is produced.</FieldDescription>
    <RadioGroup default-value="studio">
      <FieldLabel
        v-for="plan in plans"
        :key="plan.value"
        :for="`${id}-${plan.value}`"
      >
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>{{ plan.title }}</FieldTitle>
            <FieldDescription>{{ plan.description }}</FieldDescription>
          </FieldContent>
          <RadioGroupItem
            :id="`${id}-${plan.value}`"
            :value="plan.value"
          />
        </Field>
      </FieldLabel>
    </RadioGroup>
  </FieldSet>
</template>
