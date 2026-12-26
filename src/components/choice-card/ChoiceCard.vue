<script setup lang="ts">
/**
 * One option of a radio group drawn as a wide card: its title, what choosing it means, and its
 * radio at the end. The whole card is clickable. Attributes go to the radio, `class` to the card.
 */
import { injectRadioGroupRootContext } from 'reka-ui'
import type { AcceptableValue } from 'reka-ui'
import { type HTMLAttributes, computed, useId } from 'vue'

import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '../field'
import { RadioGroupItem } from '../radio-group'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  value: AcceptableValue,
  title: string,
  description?: string,
  disabled?: boolean,
  id?: string,
  class?: HTMLAttributes['class']
}>()

const group = injectRadioGroupRootContext()
const generatedId = useId()
const radioId = computed(() => props.id ?? generatedId)
const isDisabled = computed(() => props.disabled || group.disabled.value)
</script>

<template>
  <FieldLabel
    :for="radioId"
    :class="props.class"
  >
    <Field
      orientation="horizontal"
      :data-disabled="isDisabled || undefined"
    >
      <FieldContent>
        <FieldTitle :id="`${radioId}-title`">{{ title }}</FieldTitle>
        <FieldDescription
          v-if="description"
          :id="`${radioId}-description`"
        >
          {{ description }}
        </FieldDescription>
        <slot />
      </FieldContent>
      <RadioGroupItem
        v-bind="$attrs"
        :id="radioId"
        :value="value"
        :disabled="isDisabled"
        :aria-labelledby="`${radioId}-title`"
        :aria-describedby="description ? `${radioId}-description` : undefined"
      />
    </Field>
  </FieldLabel>
</template>
