<script setup lang="ts">
import { CodeEditor } from '@north-foundry/web-ui/code-editor'
import { Field, FieldDescription, FieldLabel } from '@north-foundry/web-ui/field'
import { CircleAlert, CircleCheck } from '@lucide/vue'
import { computed, ref } from 'vue'

import { problemsOf, recipe, recipeLanguage } from './recipe'

const text = ref(recipe.replace('stir', 'shake'))
const problems = computed(() => problemsOf(text.value))
</script>

<template>
  <Field :data-invalid="problems.length > 0">
    <FieldLabel for="recipe-problems">Recipe</FieldLabel>
    <CodeEditor
      id="recipe-problems"
      v-model="text"
      :extensions="recipeLanguage"
      :diagnostics="problems"
      :max-rows="14"
      :aria-invalid="problems.length > 0"
      aria-describedby="recipe-problems-status recipe-problems-help"
    >
      <template #status="{ line, column }">
        <span
          id="recipe-problems-status"
          class="flex min-w-0 items-center gap-1.5"
          aria-live="polite"
        >
          <template v-if="problems[0]">
            <CircleAlert
              class="size-3.5 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <span class="truncate text-destructive">{{ problems[0].message }}</span>
          </template>
          <template v-else>
            <CircleCheck
              class="size-3.5 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>Ready to cook</span>
          </template>
        </span>
        <span class="ml-auto shrink-0 font-mono tabular-nums">Ln {{ line }}, Col {{ column }}</span>
      </template>
    </CodeEditor>
    <FieldDescription id="recipe-problems-help">
      Type a letter at the start of a line, or press Control Space, for the statements.
    </FieldDescription>
  </Field>
</template>
