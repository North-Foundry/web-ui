<script setup lang="ts">
import { ref } from 'vue';

import { Combobox } from '@north-foundry/web-ui';

import { countries, type Country } from './data';

const props = withDefaults(defineProps<{
  size?: 'default' | 'sm';
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  invalid?: boolean;
}>(), {
  size: 'default',
  placeholder: 'Choose a country',
  searchPlaceholder: 'Search countries…',
  emptyText: 'No country found',
  disabled: false,
  invalid: false,
});

const value = ref<Country | null>(null);
</script>

<template>
  <div class="grid min-h-96 place-items-start justify-center p-12">
    <div class="flex w-64 flex-col gap-3">
      <Combobox
        v-model="value"
        :options="countries"
        option-label="name"
        option-key="code"
        :size="props.size"
        :placeholder="props.placeholder"
        :search-placeholder="props.searchPlaceholder"
        :empty-text="props.emptyText"
        :disabled="props.disabled"
        :aria-invalid="props.invalid || undefined"
        class="w-full"
      />
      <p class="font-mono text-caption text-muted-foreground">value: {{ value?.code ?? 'null' }}</p>
    </div>
  </div>
</template>
