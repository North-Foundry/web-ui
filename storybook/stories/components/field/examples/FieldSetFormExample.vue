<script setup lang="ts">
import { useId } from 'vue'

import {
  Button,
  Checkbox,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea
} from '@north-foundry/web-ui'

const id = useId()
const countries = ['Italy', 'Germany', 'France', 'Spain', 'Netherlands']
</script>

<template>
  <form
    class="w-full max-w-md"
    @submit.prevent
  >
    <FieldGroup>
      <FieldSet>
        <FieldLegend>Delivery address</FieldLegend>
        <FieldDescription>Where the finished prints should be sent.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel :for="`${id}-name`">Full name</FieldLabel>
            <Input
              :id="`${id}-name`"
              autocomplete="name"
              placeholder="Ada Lovelace"
              required
            />
          </Field>
          <Field>
            <FieldLabel :for="`${id}-street`">Street</FieldLabel>
            <Input
              :id="`${id}-street`"
              autocomplete="street-address"
              placeholder="Via Roma 12"
            />
          </Field>
          <div class="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel :for="`${id}-city`">City</FieldLabel>
              <Input
                :id="`${id}-city`"
                autocomplete="address-level2"
                placeholder="Turin"
              />
            </Field>
            <Field>
              <FieldLabel :for="`${id}-postal`">Postal code</FieldLabel>
              <Input
                :id="`${id}-postal`"
                autocomplete="postal-code"
                placeholder="10121"
              />
            </Field>
          </div>
          <Field>
            <FieldLabel :for="`${id}-country`">Country</FieldLabel>
            <Select default-value="Italy">
              <SelectTrigger
                :id="`${id}-country`"
                class="w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="country in countries"
                  :key="country"
                  :value="country"
                >
                  {{ country }}
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSeparator />

      <FieldSet>
        <FieldLegend>Billing</FieldLegend>
        <FieldDescription>The address printed on the invoice.</FieldDescription>
        <FieldGroup>
          <Field orientation="horizontal">
            <Checkbox
              :id="`${id}-same`"
              :default-value="true"
            />
            <FieldLabel
              :for="`${id}-same`"
              class="font-normal"
            >
              Same as the delivery address
            </FieldLabel>
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldGroup>
          <Field>
            <FieldLabel :for="`${id}-notes`">Notes</FieldLabel>
            <Textarea
              :id="`${id}-notes`"
              placeholder="Leave the parcel with the porter."
              class="resize-none"
            />
          </Field>
        </FieldGroup>
      </FieldSet>

      <Field orientation="horizontal">
        <Button type="submit">Save</Button>
        <Button
          type="button"
          variant="outline"
        >
          Cancel
        </Button>
      </Field>
    </FieldGroup>
  </form>
</template>
